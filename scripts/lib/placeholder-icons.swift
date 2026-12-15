// Renders placeholder app icons (initials on the brand color) with AppKit.
// Usage: xcrun swift placeholder-icons.swift <initials> <brandHex> <brandDarkHex> <outDir>
// macOS only: the starter targets iOS first and is developed on a Mac.
import AppKit

let args = CommandLine.arguments
guard args.count == 5 else { fatalError("usage: placeholder-icons.swift <initials> <brandHex> <brandDarkHex> <outDir>") }
let initials = args[1], outDir = args[4]

func color(_ hex: String) -> NSColor {
  var v: UInt64 = 0
  Scanner(string: hex.replacingOccurrences(of: "#", with: "")).scanHexInt64(&v)
  return NSColor(srgbRed: CGFloat((v >> 16) & 0xFF) / 255, green: CGFloat((v >> 8) & 0xFF) / 255, blue: CGFloat(v & 0xFF) / 255, alpha: 1)
}

func render(_ name: String, size: Int, background: NSColor?, foreground: NSColor, textScale: CGFloat) {
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8, samplesPerPixel: 4,
                             hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  let rect = NSRect(x: 0, y: 0, width: size, height: size)
  if let bg = background { bg.setFill(); rect.fill() }
  let font = NSFont.systemFont(ofSize: CGFloat(size) * textScale, weight: .bold)
  let text = NSAttributedString(string: initials, attributes: [.font: font, .foregroundColor: foreground])
  let b = text.boundingRect(with: rect.size, options: [.usesLineFragmentOrigin])
  text.draw(at: NSPoint(x: (CGFloat(size) - b.width) / 2, y: (CGFloat(size) - b.height) / 2))
  NSGraphicsContext.restoreGraphicsState()
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(outDir)/\(name)"))
}

let brand = color(args[2]), brandDark = color(args[3])
render("icon.png", size: 1024, background: brand, foreground: .white, textScale: 0.40)
render("icon-dark.png", size: 1024, background: nil, foreground: brandDark, textScale: 0.40)
render("icon-tinted.png", size: 1024, background: .black, foreground: .white, textScale: 0.40)
render("splash-icon.png", size: 512, background: nil, foreground: .white, textScale: 0.40)
render("android-icon-foreground.png", size: 1024, background: nil, foreground: .white, textScale: 0.26)
render("android-icon-monochrome.png", size: 1024, background: nil, foreground: .white, textScale: 0.26)
