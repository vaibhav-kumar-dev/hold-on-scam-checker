import ExpoModulesCore
import Vision

public class ReadPictureModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReadPicture")

    AsyncFunction("readText") { (url: URL) -> String in
      let picture = try Data(contentsOf: url)
      let request = VNRecognizeTextRequest()
      request.recognitionLevel = .accurate
      // Correction would quietly turn "paypa1" into "paypal", and the swapped letter is the evidence.
      request.usesLanguageCorrection = false
      try VNImageRequestHandler(data: picture, options: [:]).perform([request])
      let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
      return lines.joined(separator: "\n")
    }
  }
}
