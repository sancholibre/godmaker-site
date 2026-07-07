import Vision
import CoreImage
import Foundation

let args = CommandLine.arguments
guard args.count == 3 else { fputs("usage: swift lift.swift input output.png\n", stderr); exit(1) }
let inputURL = URL(fileURLWithPath: args[1])
let outputURL = URL(fileURLWithPath: args[2])

guard let ciImage = CIImage(contentsOf: inputURL) else { fputs("cannot read \(args[1])\n", stderr); exit(1) }
let handler = VNImageRequestHandler(ciImage: ciImage)
let request = VNGenerateForegroundInstanceMaskRequest()
do {
    try handler.perform([request])
    guard let result = request.results?.first else { fputs("no foreground found in \(args[1])\n", stderr); exit(2) }
    let buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
    let masked = CIImage(cvPixelBuffer: buffer)
    let context = CIContext()
    guard let cs = CGColorSpace(name: CGColorSpace.sRGB),
          let png = context.pngRepresentation(of: masked, format: .RGBA8, colorSpace: cs) else {
        fputs("png encode failed\n", stderr); exit(3)
    }
    try png.write(to: outputURL)
    print("lifted -> \(args[2])")
} catch {
    fputs("error: \(error)\n", stderr); exit(4)
}
