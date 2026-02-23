import React, { useState, useEffect } from 'react';
import logo from './logo.svg';
import './App.css';

function App() {
  const [candidato, setCandidato] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [repoUrls, setRepoUrls] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const base_url = "https://botfilter-h5ddh6dye8exb7ha.centralus-01.azurewebsites.net";
    const email = "maty.pc@gmail.com";

    const handleRepoChange = (jobId, value) => {
      setRepoUrls(prev => ({
        ...prev,
        [jobId]: value
      }));
    };

    const handleApply = async (jobId) => {
      try {
        const body = {
          uuid: candidato.uuid,
          jobId: jobId,
          candidateId: candidato.id,
          repoUrl: repoUrls[jobId]
        };

        const response = await fetch(
          `${base_url}/api/candidate/apply-to-job`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
          }
        );

        if (!response.ok) {
          throw new Error("Error al postularse");
        }

        setSuccessMessage("Postulación enviada correctamente ✅");
      } catch (err) {
        setError(err.message);
      }
    };

    const fetchData = async () => {
      try {
        // Traer candidato
        const candidateResponse = await fetch(
          `${base_url}/api/candidate/get-by-email?email=${email}`
        );
        if (!candidateResponse.ok) {
          throw new Error("Error obteniendo candidato");
        }
        const candidateData = await candidateResponse.json();
        setCandidato(candidateData);
        // Traer jobs
        const jobsResponse = await fetch(
          `${base_url}/api/jobs/get-list`
        );
        if (!jobsResponse.ok) {
          throw new Error("Error obteniendo jobs");
        }
        const jobsData = await jobsResponse.json();
        setJobs(jobsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (

    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />

        <h3>Datos del Candidato:</h3>
        {loading && <p>Cargando...</p>}
        {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        {candidato && (
          <div style={{ textAlign: 'left', border: '1px solid white', padding: '20px' }}>
            <pre>{JSON.stringify(candidato, null, 2)}</pre>
          </div>
        )}

        <h3>Lista de Jobs:</h3>
        {jobs.length > 0 && (
          <div style={{ textAlign: 'left', border: '1px solid white', padding: '20px', marginTop: '20px' }}>
            <pre>{JSON.stringify(jobs, null, 2)}</pre>
          </div>
        )}
        {jobs.map(job => (
          <div
            key={job.id}
            style={{
              border: "1px solid white",
              padding: "20px",
              marginBottom: "15px",
              textAlign: "left"
            }}
          >
            <h4>{job.title}</h4>

            <input
              type="text"
              placeholder="https://github.com/MatiasSerrano88/Postulacion.git"
              value={repoUrls[job.id] || ""}
              onChange={(e) => handleRepoChange(job.id, e.target.value)}
              style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
            />

            <button onClick={() => handleApply(job.id)}>
              Submit
            </button>
          </div>
        ))}

        {successMessage && <p style={{ color: "lightgreen" }}>{successMessage}</p>}
      </header>
    </div>
  );
}

export default App;