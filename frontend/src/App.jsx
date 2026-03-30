import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import api from './api/axios';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import './App.css';

const HomePage = () => (
    <div className="page">
        <h1>Welcome to College Resource Share</h1>
        <p>Register or login to browse, upload, and manage educational resources.</p>
    </div>
);

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const { data } = await api.post('/auth/login', form);
            login(data.user, data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="page">
            <h2>Login</h2>
            <form onSubmit={handleSubmit} className="card">
                <input type="email" placeholder="Email" value={form.email} required onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input type="password" placeholder="Password" value={form.password} required onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <button type="submit">Login</button>
            </form>
            {error && <p className="error">{error}</p>}
        </div>
    );
};

const RegisterPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ name: '', email: '', studentId: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const { data } = await api.post('/auth/register', form);
            login(data.user, data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="page">
            <h2>Register</h2>
            <form onSubmit={handleSubmit} className="card">
                <input type="text" placeholder="Full name" value={form.name} required onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input type="email" placeholder="Email" value={form.email} required onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input type="text" placeholder="Student ID" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
                <input type="password" placeholder="Password" value={form.password} required minLength={6} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <button type="submit">Sign Up</button>
            </form>
            {error && <p className="error">{error}</p>}
        </div>
    );
};

const DashboardPage = () => {
    const { user } = useAuth();
    const [resources, setResources] = useState([]);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');

    const loadResources = async (q = '') => {
        try {
            const url = q ? `/resources/search?q=${encodeURIComponent(q)}` : '/resources';
            const { data } = await api.get(url);
            setResources(data.resources);
        } catch (err) {
            setError('Cannot load resources. Make sure backend is running.');
        }
    };

    useEffect(() => {
        loadResources();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        loadResources(search);
    };

    return (
        <div className="page">
            <h2>Browse Resources</h2>
            <p>Signed in as: <b>{user?.name || 'Guest'}</b></p>
            <form onSubmit={handleSearch} className="search"></form>
            <input value={search} placeholder="Search by title, subject, tags" onChange={(e) => setSearch(e.target.value)} />
            <button onClick={handleSearch}>Search</button>

            {error && <p className="error">{error}</p>}
            <div className="resources-grid">
                {resources.length === 0 ? (
                    <p>No resources found. Upload your first file.</p>
                ) : (
                    resources.map((r) => (
                        <div className="resource-card" key={r._id}>
                            <h4>{r.title}</h4>
                            <p>{r.description || 'No description provided'}</p>
                            <p><b>Subject:</b> {r.subject} / <b>Semester:</b> {r.semester}</p>
                            <p><b>By:</b> {r.uploadedBy?.name || 'Unknown'}</p>
                            <a className="btn" href={r.fileUrl} target="_blank" rel="noreferrer">View file</a>
                            <a className="btn primary" href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/resources/${r._id}/download`}>Download</a>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const UploadPage = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [subject, setSubject] = useState('');
    const [semester, setSemester] = useState('');
    const [tags, setTags] = useState('');
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file || !title || !subject || !semester) {
            setMessage('Title, subject, semester and file are required.');
            return;
        }

        const data = new FormData();
        data.append('title', title);
        data.append('description', description);
        data.append('subject', subject);
        data.append('semester', semester);
        data.append('tags', tags);
        data.append('file', file);

        try {
            await api.post('/resources/upload', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setMessage('Upload successful. Refresh dashboard to see it.');
        } catch (err) {
            setMessage(err.response?.data?.message || 'Upload failed');
        }
    };

    return (
        <div className="page">
            <h2>Upload Resource</h2>
            <form onSubmit={handleSubmit} className="card">
                <input value={title} placeholder="Title" onChange={(e) => setTitle(e.target.value)} required />
                <textarea value={description} placeholder="Description" onChange={(e) => setDescription(e.target.value)} />
                <input value={subject} placeholder="Subject" onChange={(e) => setSubject(e.target.value)} required />
                <input value={semester} placeholder="Semester" onChange={(e) => setSemester(e.target.value)} required />
                <input value={tags} placeholder="Tags (comma separated)" onChange={(e) => setTags(e.target.value)} />
                <input type="file" required onChange={(e) => setFile(e.target.files[0])} />
                <button type="submit">Upload</button>
            </form>
            {message && <p className="info">{message}</p>}
        </div>
    );
};

const AdminPage = () => {
    const { isAdmin } = useAuth();
    const [users, setUsers] = useState([]);
    const [resources, setResources] = useState([]);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [u, r] = await Promise.all([api.get('/admin/users'), api.get('/admin/resources')]);
                setUsers(u.data.users);
                setResources(r.data.resources);
            } catch (err) {
                console.error(err);
            }
        };
        if (isAdmin) fetchAdminData();
    }, [isAdmin]);

    if (!isAdmin) return <Navigate to="/" />;

    return (
        <div className="page">
            <h2>Admin Panel</h2>
            <p>Users: {users.length}</p>
            <p>Resources: {resources.length}</p>
            <div className="resources-grid">
                {resources.map((r) => (
                    <div className="resource-card" key={r._id}>
                        <h4>{r.title}</h4>
                        <p>{r.subject}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <p>Loading...</p>;
    return user ? children : <Navigate to="/login" />;
};

const App = () => {
    return (
        <AuthProvider>
            <Router>
                <Navbar />
                <div className="app-container">
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                        <Route path="/upload" element={<ProtectedRoute><UploadPage /></ProtectedRoute>} />
                        <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
};

export default App;
