package expo.modules.readpicture

import android.content.Context
import android.graphics.BitmapFactory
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
      val picture = open(context, uri)
      val reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
      reader.process(picture)
        .addOnSuccessListener { found -> promise.resolve(found.textBlocks.joinToString("\n") { it.text }) }
        .addOnFailureListener { error -> promise.reject(CodedException("ERR_READ_PICTURE", "The picture could not be read", error)) }
        .addOnCompleteListener { reader.close() }
    }
  }

  /** A picture from the gallery has an address. A picture that is part of the app only has a name in a release build. */
  private fun open(context: Context, uri: String): InputImage {
    if (uri.contains(":")) return InputImage.fromFilePath(context, Uri.parse(uri))
    val id = context.resources.getIdentifier(uri, "drawable", context.packageName)
    if (id == 0) throw CodedException("ERR_READ_PICTURE", "There is no picture called $uri", null)
    val asIs = BitmapFactory.Options().apply { inScaled = false }
    return InputImage.fromBitmap(BitmapFactory.decodeResource(context.resources, id, asIs), 0)
  }
}
