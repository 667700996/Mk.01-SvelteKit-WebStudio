// Reads each picture with macOS Vision and prints one line per file: the text it
// found, or nothing. Pictures are made 640 pixels wide first: the reader takes larger
// letters for shapes, and finds nothing.   swift docs/tools/ocr.swift a.png b.png
// It reads English unless LANGUAGES names others, the likeliest first: LANGUAGES=ko-KR,en-US
import AppKit
import Vision

/// The picture at the width that the reader likes.
func small(_ image: CGImage) -> CGImage {
  let (width, height) = (640, 640 * image.height / image.width)
  let sheet = CGContext(
    data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
    space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
  guard let sheet else { return image }
  sheet.interpolationQuality = .high
  sheet.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
  return sheet.makeImage() ?? image
}

for path in CommandLine.arguments.dropFirst() {
  guard let image = NSImage(contentsOfFile: path)?.cgImage(forProposedRect: nil, context: nil, hints: nil)
  else {
    print("")
    continue
  }
  let request = VNRecognizeTextRequest()
  request.recognitionLevel = .accurate
  request.usesLanguageCorrection = false
  if let languages = ProcessInfo.processInfo.environment["LANGUAGES"] {
    request.recognitionLanguages = languages.split(separator: ",").map(String.init)
  }
  try? VNImageRequestHandler(cgImage: small(image)).perform([request])
  print((request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " "))
}
