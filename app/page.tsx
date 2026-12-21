import { APP_VERSION } from "./version";

export default function Home() {
  return (
    <main className="preview">
      <div className="panel">
        <h1>The River Café</h1>
        <p>Development preview</p>
        <p>Project foundation · Ver-{APP_VERSION}</p>
      </div>
    </main>
  );
}

