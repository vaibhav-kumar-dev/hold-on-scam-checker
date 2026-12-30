import { Redirect } from "expo-router";

/** An old or broken link opens the home screen. There is nothing useful to say about it. */
export default function NotFound() {
  return <Redirect href="/" />;
}
