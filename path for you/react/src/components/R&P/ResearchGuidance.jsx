import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import '../../css/R&P/ResearchGuidance.css';
import { 
  submitThesis, getMyTheses, 
  submitSynopsis, getMySynopses, 
  submitPaper, getMyPapers, 
  submitPPT, getMyPPTs 
} from '../../services/rp/api';

function ResearchGuidance() {
  const [activeTab, setActiveTab] = useState('thesis');
  const [loading, setLoading] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const navigate = useNavigate();
  const userEmail = localStorage.getItem('rp_userEmail');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [field1, setField1] = useState(''); // research_area, domain, keywords, target_audience
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (!userEmail) {
      navigate('/moduleii/rp_u_login');
      return;
    }
    fetchSubmissions();
  }, [activeTab, userEmail]);

  const fetchSubmissions = async () => {
    try {
      if (activeTab === 'thesis') setSubmissions(await getMyTheses(userEmail));
      if (activeTab === 'synopsis') setSubmissions(await getMySynopses(userEmail));
      if (activeTab === 'paper') setSubmissions(await getMyPapers(userEmail));
      if (activeTab === 'ppt') setSubmissions(await getMyPPTs(userEmail));
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !field1) {
      alert("Please fill all fields!");
      return;
    }
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('user_email', userEmail);
    if (file) formData.append('file', file);

    setLoading(true);
    try {
      if (activeTab === 'thesis') {
        formData.append('research_area', field1);
        await submitThesis(formData);
      } else if (activeTab === 'synopsis') {
        formData.append('domain', field1);
        await submitSynopsis(formData);
      } else if (activeTab === 'paper') {
        formData.append('abstract', description); // paper uses abstract
        formData.append('keywords', field1);
        await submitPaper(formData);
      } else if (activeTab === 'ppt') {
        formData.append('topic', title);
        formData.append('target_audience', field1);
        await submitPPT(formData);
      }
      
      alert("Submitted successfully!");
      setTitle(''); setDescription(''); setField1(''); setFile(null);
      fetchSubmissions();
    } catch (err) {
      alert("Error submitting: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const getDynamicLabels = () => {
    switch (activeTab) {
      case 'thesis': return { title: 'Thesis Title', desc: 'Description', f1: 'Research Area' };
      case 'synopsis': return { title: 'Synopsis Title', desc: 'Description', f1: 'Domain' };
      case 'paper': return { title: 'Paper Title', desc: 'Abstract', f1: 'Keywords' };
      case 'ppt': return { title: 'Presentation Topic', desc: 'Description', f1: 'Target Audience' };
      default: return { title: 'Title', desc: 'Description', f1: 'Extra Field' };
    }
  };

  const labels = getDynamicLabels();

  return (
    <div className="research-guidance-rg">
      <div className="sidebar-rg">
        <h2>ResearchMaster</h2>
        <ul>
          <li className={activeTab === 'thesis' ? 'active' : ''} onClick={() => setActiveTab('thesis')}>Thesis Guidance</li>
          <li className={activeTab === 'synopsis' ? 'active' : ''} onClick={() => setActiveTab('synopsis')}>Synopsis</li>
          <li className={activeTab === 'paper' ? 'active' : ''} onClick={() => setActiveTab('paper')}>Paper Publications</li>
          <li className={activeTab === 'ppt' ? 'active' : ''} onClick={() => setActiveTab('ppt')}>PPT Guidance</li>
        </ul>
      </div>
      
      <div className="main-content-rg">
        <header className="topbar-rg">
          <h3>{labels.title.split(' ')[0]} Hub</h3>
          <button onClick={() => { localStorage.removeItem('rp_userEmail'); navigate('/moduleii/rp_u_login'); }} style={{padding: '8px 16px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer'}}>Logout</button>
        </header>

        <div className="content-area-rg" style={{ display: 'flex', gap: '30px', padding: '20px' }}>
          
          {/* LEFT: UPLOAD FORM */}
          <div style={{ flex: '1', background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginBottom: '20px' }}>Submit New {labels.title.split(' ')[0]}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>{labels.title}</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} required />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>{labels.desc}</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="4" style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} required></textarea>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>{labels.f1}</label>
                <input type="text" value={field1} onChange={(e) => setField1(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} required />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Upload Document (PDF/DOC)</label>
                <input type="file" onChange={handleFileChange} style={{ width: '100%' }} />
              </div>
              <button type="submit" disabled={loading} style={{ background: '#0070ba', color: '#fff', padding: '12px', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>

          {/* RIGHT: SUBMISSIONS LIST */}
          <div style={{ flex: '1', background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginBottom: '20px' }}>My Submissions</h2>
            {submissions.length === 0 ? (
              <p>No submissions found for this category.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {submissions.map((sub, idx) => (
                  <div key={idx} style={{ border: '1px solid #eee', padding: '15px', borderRadius: '6px' }}>
                    <h4 style={{ margin: '0 0 10px 0', color: '#001F3F' }}>{sub.thesis_title || sub.title || sub.topic}</h4>
                    <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#555' }}>
                      <strong>Status:</strong> <span style={{ color: sub.status === 'pending' ? '#f59e0b' : '#10b981' }}>{sub.status.toUpperCase()}</span>
                    </p>
                    {sub.admin_comments && (
                      <div style={{ background: '#f8fafc', padding: '10px', marginTop: '10px', fontSize: '13px', borderLeft: '3px solid #0070ba' }}>
                        <strong>Expert Feedback:</strong> {sub.admin_comments}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default ResearchGuidance;
