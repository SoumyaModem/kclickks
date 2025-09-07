import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h2>Dashboard (Protected)</h2>
      {error && <div style={{ color: "crimson" }}>{error}</div>}
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}