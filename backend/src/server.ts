
import { env } from "./config/env";
import app from "./app";

app.listen(env.PORT, () => {
  console.log(`Pixora server is running on port ${env.PORT}`);
});
