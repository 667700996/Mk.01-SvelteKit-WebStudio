// Reads each picture with macOS Vision and prints one line per file: the text it
// found, or nothing. Used by inverse-proof.mjs.   swift docs/tools/ocr.swift a.png b.png
import AppKit
import Vision

for path in CommandLine.arguments.dropFirst() {
  guard let image = NSImage(contentsOfFile: path)?.cgImage(forProposedRect: nil, context: nil, hints: nil)
  else {
    print("")
    continue
  }
  let request = VNRecognizeTextRequest()
  request.recognitionLevel = .accurate
  request.usesLanguageCorrection = false
  try? VNImageRequestHandler(cgImage: image).perform([request])
  print((request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " "))
}
