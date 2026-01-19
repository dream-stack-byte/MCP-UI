import { useState } from 'react'
import ReactMarkdown from "react-markdown";
import axios from 'axios'
import './App.css'

axios.defaults.withCredentials = true;

function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSend() {
    try {
      setLoading(true);
      setOutput("");

      const response = await axios.post("http://localhost:8000/claude", {
        prompt: input,
        withCredentials: true,
      });

      if (response.data.type === "contacts") {
        setOutput(response.data.contacts);
      } else if (response.data.type === "invalid") {
        setOutput(response.data.message);
      } else if (response.data.type === "created") {
        console.log(response.data);
        setOutput("Successfully created!")
      } else if (response.data.type === "deleted") {
        console.log(response.data);
        setOutput("Successfully deleted!")
      } else if (response.data.type === "edited") {
        console.log(response.data);
        setOutput("Successfully Changed!")
      } else {
        setOutput(response.data.text);
      }
    } catch (e) {
      setOutput("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  async function onLogin() {
    try {
      const response = await axios.post("http://localhost:8000/salesforce/login", {
        withCredentials: true
      });
      const url = response.data.url;
      console.log(response.data);
      window.location.href = url;   // redirect browser

    } catch (e) {
      setOutput("Error: " + e.message);
    }
  }

  const resultMessage = (
    <div id="id-output-box">
      <ReactMarkdown>{output}</ReactMarkdown>
    </div>
  );


  return (
    <div id="id-wrapper">
      <h2>MCP Demo UI</h2>
      <textarea
        id="id-prompt-box"
        rows={5}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask something..."
      />
      <button id="id-button-send" onClick={onSend} disabled={loading || !input.trim()}>
        {loading ? "Sending..." : "Send to Claude"}
      </button>
      <button id="id-button-login" onClick={onLogin}>
        Log In
      </button>
      {
        typeof output === "string"
          ? resultMessage
          : <table>
            <thead>
              <tr>
                <th>No</th>
                <th>ID</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {output.map((c, index) => (
                <tr key={c.Id}>
                  <td>{index + 1}</td>
                  <td>{c.Id}</td>
                  <td>{c.FirstName}</td>
                  <td>{c.LastName}</td>
                  <td>{c.Email}</td>
                </tr>
              ))}
            </tbody>
          </table>
      }


    </div>
  );
}

export default App
