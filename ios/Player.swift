import SwiftUI
import AVFoundation
import MediaPlayer

let content = Bundle.main.bundleURL.appendingPathComponent("Content")
struct Track: Codable, Identifiable {
    let id, title, tag, topic, quote, num, cover: String
    let seconds: Int
    let parts: [String]
    let audio: [String:[String]]
}

@MainActor final class Player: ObservableObject {
    @Published var track: Track?
    @Published var playing = false
    @Published var error = false
    var musicEnabled = true {
        didSet { if oldValue != musicEnabled { syncMusic() } }
    }
    @Published private(set) var elapsed = 0
    private var nature: AVAudioPlayer?
    private var clock: Task<Void,Never>?
    private var started = 0.0
    private var accumulated = 0.0

    func playNature(_ index:Int, title:String, lines:[String] = [], minutes:Int = 60) {
        clearQueue()
        error = false
        music?.pause()
        let file = "nature"+String(index)+".mp3"
        do {
            let sound = try AVAudioPlayer(contentsOf:content.appendingPathComponent(file))
            sound.numberOfLoops = max(0,Int(ceil(Double(minutes*60) / sound.duration))-1)
            nature = sound
            track = Track(id:"nature-"+title,title:title,tag:"",topic:"nature",quote:"",num:"",cover:"",seconds:minutes*60,parts:lines,audio:[:])
            resume()
        } catch { stop(); self.error = true }
    }

    private func runClock(_ sound: AVAudioPlayer) {
        clock?.cancel()
        started = sound.deviceCurrentTime
        clock = Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(for:.milliseconds(250))
                guard !Task.isCancelled, let self, self.nature === sound else { return }
                self.elapsed = Int(self.accumulated + max(0,sound.deviceCurrentTime-self.started))
                if !sound.isPlaying || self.elapsed >= (self.track?.seconds ?? 0) { self.stop(); return }
            }
        }
    }

    var inNatureList = false { didSet { syncMusic() } }
    private var foreground = false
    private var music: AVAudioPlayer?
    private var musicRestart: Task<Void,Never>?

    private func restartMusicForTrack() {
        musicRestart?.cancel()
        music?.pause()
        music?.currentTime = 0
        musicRestart = Task { [weak self] in
            try? await Task.sleep(for:.milliseconds(500))
            guard !Task.isCancelled, let self else { return }
            self.musicRestart = nil
            if self.playing { self.syncMusic() }
        }
    }

    private let queue = AVQueuePlayer()

    var duration: Double {
        guard let seconds = queue.currentItem?.duration.seconds, seconds.isFinite, seconds > 0 else { return 0 }
        return seconds
    }
    private var seekTask: Task<Void,Never>?
    private var pendingPosition: Double?
    var position: Double {
        if let pendingPosition { return pendingPosition }
        let seconds = queue.currentTime().seconds
        return seconds.isFinite ? min(duration, max(0, seconds)) : 0
    }

    func seek(to seconds: Double) {
        guard duration > 0, seconds.isFinite else { return }
        let target = min(duration, max(0, seconds))
        pendingPosition = target
        seekTask?.cancel()
        queue.currentItem?.cancelPendingSeeks()
        seekTask = Task { [weak self] in
            // Coalesce rapid slider changes and keep the latest requested position.
            try? await Task.sleep(for:.milliseconds(45))
            guard !Task.isCancelled, let self else { return }
            let time = CMTime(seconds:target, preferredTimescale:600)
            let done = await self.queue.seek(to:time,toleranceBefore:.zero,toleranceAfter:.zero)
            guard !Task.isCancelled else { return }
            self.pendingPosition = nil
            if done && self.playing { self.queue.play() }
            self.update()
        }
    }

    func setForeground(_ active: Bool) {
        foreground = active
        syncMusic()
    }

    private func syncMusic() {
        let session = AVAudioSession.sharedInstance()
        let browsing = !inNatureList && track == nil && foreground && !session.isOtherAudioPlaying
        guard musicRestart == nil && nature == nil && musicEnabled && (playing || browsing) else {
            music?.pause()
            return
        }
        do {
            // Ambient follows the silent switch. Explicit playback keeps lock-screen support.
            if !playing {
                try session.setCategory(.ambient,mode:.default)
                try session.setActive(true)
            }
            if music == nil {
                let loop = try AVAudioPlayer(contentsOf:content.appendingPathComponent("qetesi.mp3"))
                loop.numberOfLoops = -1
                music = loop
            }
            guard let music else { return }
            if !music.isPlaying {
                music.volume = 0
                music.play()
            }
            music.setVolume(playing ? 0.05 : 0.16,fadeDuration:playing ? 0.45 : 1.6)
        } catch {
            music?.pause()
            print("[Mendja] Background music unavailable")
        }
    }
    private var status: NSKeyValueObservation?
    private var events = [NSObjectProtocol]()

    init() {
        let controls = MPRemoteCommandCenter.shared()
        controls.playCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.resume() }
            return .success
        }
        controls.pauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.pause() }
            return .success
        }
        let center = NotificationCenter.default
        events.append(center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] note in
            if note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.began.rawValue {
                Task { @MainActor in self?.pause() }
            }
        })
        events.append(center.addObserver(forName: AVAudioSession.routeChangeNotification, object: nil, queue: .main) { [weak self] note in
            if note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue {
                Task { @MainActor in self?.pause() }
            }
        })
    }

    private var end: NSObjectProtocol?
    func start(_ item: Track, voice: String) {
        error = false
        guard let paths = item.audio[voice], !paths.isEmpty else { error = true; return }
        clearQueue()
        restartMusicForTrack()
        track = item
        for path in paths {
            let part = AVPlayerItem(url: content.appendingPathComponent(path))
            queue.insert(part, after: nil)
        }
        end = NotificationCenter.default.addObserver(forName: .AVPlayerItemDidPlayToEndTime, object: queue.items().last, queue: .main) { [weak self] _ in
            Task { @MainActor in
                if self?.nature == nil && self?.queue.items().isEmpty == true { self?.stop() }
            }
        }
        status = queue.observe(\.currentItem, options: [.new]) { [weak self] _, _ in
            Task { @MainActor in
                guard let self, self.nature == nil else { return }
                if self.queue.currentItem == nil { self.stop() }
                else { self.watch() }
            }
        }
        watch()
        resume()
    }
    private var failure: NSKeyValueObservation?
    private func watch() {
        failure = queue.currentItem?.observe(\.status, options: [.initial,.new]) { [weak self] item, _ in
            if item.status == .failed {
                Task { @MainActor in
                    if self?.queue.currentItem === item { self?.stop(); self?.error = true }
                }
            }
        }
    }
    func resume() {
        guard track != nil, !playing else { return }
        do {
            let session = AVAudioSession.sharedInstance()
            music?.volume = min(music?.volume ?? 0,0.05)
            try session.setCategory(.playback, mode: .default)
            try session.setActive(true)
            if let sound = nature {
                guard sound.play() else { throw URLError(.cannotOpenFile) }
                runClock(sound)
            } else { queue.play() }
            playing = true
            syncMusic()
            update()
        } catch { stop(); self.error = true }
    }
    func pause() {
        music?.pause()
        if let sound = nature, playing {
            clock?.cancel()
            accumulated += max(0,sound.deviceCurrentTime-started)
            sound.pause()
        }
        queue.pause()
        playing = false
        update()
    }
    private func update() {
        guard let track else { return }
        var info: [String:Any] = [
            MPMediaItemPropertyTitle: track.title, MPMediaItemPropertyArtist: "Mendja",
            MPNowPlayingInfoPropertyPlaybackRate: playing ? 1.0 : 0.0]
        if duration > 0 {
            info[MPMediaItemPropertyPlaybackDuration] = duration
            info[MPNowPlayingInfoPropertyElapsedPlaybackTime] = position
        }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }
    private func clearQueue() {
        musicRestart?.cancel()
        musicRestart = nil
        seekTask?.cancel()
        seekTask = nil
        pendingPosition = nil
        queue.currentItem?.cancelPendingSeeks()
        clock?.cancel()
        nature?.stop()
        nature = nil
        elapsed = 0
        accumulated = 0
        if let end { NotificationCenter.default.removeObserver(end) }
        end = nil
        status = nil
        failure = nil
        queue.pause()
        queue.removeAllItems()
        playing = false
        track = nil
        MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
    }

    func stop() {
        if track != nil {
            clearQueue()
            music?.pause()
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        }
        syncMusic()
    }
}
