import { requireOptionalNativeModule } from "expo";

type ReadPictureModule = { readText(uri: string): Promise<string> };

const native = requireOptionalNativeModule<ReadPictureModule>("ReadPicture");

/**
 * Reads the words in a picture on the phone itself: Apple Vision on iPhone, ML Kit on Android.
 * The picture never leaves the phone. Fails when this build has no reader, for example in Expo Go.
 */
export async function readPicture(uri: string): Promise<string> {
  if (!native) throw new Error("This build cannot read pictures");
  return native.readText(uri);
}
