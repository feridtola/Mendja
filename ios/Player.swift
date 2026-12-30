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
    private let queue = AVQueuePlayer()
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
        stop()
        error = false
        guard let paths = item.audio[voice], !paths.isEmpty else { error = true; return }
        track = item
        for path in paths {
            let part = AVPlayerItem(url: content.appendingPathComponent(path))
            queue.insert(part, after: nil)
        }
        end = NotificationCenter.default.addObserver(forName: .AVPlayerItemDidPlayToEndTime, object: queue.items().last, queue: .main) { [weak self] _ in
            Task { @MainActor in
                if self?.queue.items().isEmpty == true { self?.stop() }
            }
        }
        status = queue.observe(\.currentItem, options: [.new]) { [weak self] _, _ in
            Task { @MainActor in
                guard let self else { return }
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
        guard track != nil else { return }
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default)
            try session.setActive(true)
            queue.play()
            playing = true
            update()
        } catch { stop(); self.error = true }
    }
    func pause() {
        queue.pause()
        playing = false
        update()
    }
    private func update() {
        guard let track else { return }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = [
            MPMediaItemPropertyTitle: track.title, MPMediaItemPropertyArtist: "Mendja",
            MPNowPlayingInfoPropertyPlaybackRate: playing ? 1.0 : 0.0]
    }
    func stop() {
        if let end { NotificationCenter.default.removeObserver(end) }
        end = nil
        status = nil
        failure = nil
        queue.pause()
        queue.removeAllItems()
        playing = false
        track = nil
        MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
}
