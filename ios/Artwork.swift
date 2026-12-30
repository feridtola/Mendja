// macOS import tool only. Rasterize the same web SVGs for offline use.
import AppKit
import JavaScriptCore

let source = URL(fileURLWithPath: CommandLine.arguments[1])
let output = URL(fileURLWithPath: CommandLine.arguments[2])
func read(_ name: String) throws -> String {
    try String(contentsOf: source.appendingPathComponent(name), encoding: .utf8)
}
let js = JSContext()!
js.exceptionHandler = { _, error in fatalError(error?.toString() ?? "Artwork import failed") }
let app = try read("app.js")
let icons = app[app.range(of:"const paths=")!.lowerBound..<app.range(of:"const nav=")!.lowerBound]
let assign = try read("explore.js").components(separatedBy:"\n").first { $0.contains("coverArt[row.id]=") }!
let code = try read("covers.js") + "\n" + icons + "\n" + """
function artwork(row, index) {
    const groups = {size:index};
    \(assign)
    const img = landscape(row.id);
    return decodeURIComponent(img.split('svg+xml,')[1].split('"')[0]);
}
function symbol(key) {
    if (!paths[key]) throw Error(key);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
}
"""
js.evaluateScript(code)

func render(_ name: String, _ svg: String, _ width: Int) throws {
    let image = NSImage(data:Data(svg.utf8))!
    let bitmap = NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:width,pixelsHigh:width,
        bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,
        bytesPerRow:0,bitsPerPixel:0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep:bitmap)
    image.draw(in:NSRect(x:0,y:0,width:width,height:width))
    NSGraphicsContext.restoreGraphicsState()
    try bitmap.representation(using:.png,properties:[:])!.write(to:output.appendingPathComponent(name+".png"))
}
let rows = try JSONSerialization.jsonObject(with: Data(read("series.json").utf8)) as! [[String:Any]]
var groups = Set<String>()
var saved = Set<String>()
var mapping = [String:String]()
for row in rows {
    groups.insert(row["topic"] as! String)
    let id = row["id"] as! String
    let svg = js.objectForKeyedSubscript("artwork")!.call(withArguments:[row, groups.count])!.toString()!
    let pair = js.objectForKeyedSubscript("JSON")!.invokeMethod("stringify",withArguments:[id])!.toString()!
    let key = js.evaluateScript("coverArt["+pair+"].slice(0,2).join('-')")!.toString()!
    mapping[id] = "cover-"+key+".png"
    if saved.insert(key).inserted { try render("cover-"+key,svg,300) }
}
try JSONEncoder().encode(mapping).write(to:output.appendingPathComponent("mapping.json"))
for name in ["sun","heart","buoy","compass","profile"] {
    let svg = js.objectForKeyedSubscript("symbol")!.call(withArguments:[name])!.toString()!
    try render("nav-"+name,svg,90)
}
print("Imported", saved.count, "web landscapes and 5 menu icons")
