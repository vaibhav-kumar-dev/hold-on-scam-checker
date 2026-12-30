package expo.modules.readpicture

import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ReadPictureModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ReadPicture")

    AsyncFunction("readText") { uri: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val picture = InputImage.fromFilePath(context, Uri.parse(uri))
      val reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
      reader.process(picture)
        .addOnSuccessListener { found -> promise.resolve(found.textBlocks.joinToString("\n") { it.text }) }
        .addOnFailureListener { error -> promise.reject(CodedException("ERR_READ_PICTURE", "The picture could not be read", error)) }
        .addOnCompleteListener { reader.close() }
    }
  }
}
