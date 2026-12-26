import { buildApp } from './app.mjs';

const port = Number(process.env.PORT || 3000);
const { app } = await buildApp({ isProduction: true });

app.listen(port, () => {
  console.log(`New Brid Livestock Feeds production server running at http://localhost:${port}`);
});
