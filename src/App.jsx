import { Navbar, Container, Nav, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Routes, Route, BrowserRouter, Link, Outlet, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { useClerk } from '@clerk/react';
import { AuthProvider } from './components/AuthProvider';
import { AuthContext } from './contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

import AuthPage from './pages/AuthPage';
import Releases from './pages/Releases';
import LandingPage from './pages/LandingPage';
import GameCollection from './pages/GameCollection';
import ErrorPage from './pages/ErrorPage';
import GameSummary from './pages/GameSummary';
import TrackerPage from './pages/TrackerPage';
import TrackerSummary from './pages/TrackerSummary';


export const BASE_URL = `https://otome-haven-api.vercel.app`;
export const VNDB_URL = `https://api.vndb.org/kana`;
export const BASE_URL_DEV = `http://localhost:5000`;

function Layout() {
    const { currentUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const { signOut } = useClerk();

    const accountLabel =
        currentUser?.username ||
        currentUser?.fullName ||
        currentUser?.primaryEmailAddress?.emailAddress ||
        'Account';

    return (
        <>
            <Navbar expand="md" className="navbar">
                <Container>
                    <Navbar.Brand className="navbar-title" as={Link} to='/'><strong>Otome Haven 🌸</strong></Navbar.Brand>
                    <Navbar.Toggle aria-controls='main-navbar' />
                    <Navbar.Collapse className='justify-content-end' id='main-navbar'>
                        <Nav>
                            <Nav.Link className="navbar-tabs" as={Link} to='/releases'><strong>Releases</strong></Nav.Link>
                            <Nav.Link className="navbar-tabs" as={Link} to='/collection'><strong>Collection</strong></Nav.Link>
                            <Nav.Link className="navbar-tabs" as={Link} to='/tracker'><strong>Tracker</strong></Nav.Link>
                            {currentUser ? (
                                <OverlayTrigger
                                    className="navbar-tabs"
                                    placement="bottom"
                                    overlay={<Tooltip id="logout-tooltip">Logout</Tooltip>}
                                >
                                    <Nav.Link
                                        className="navbar-tabs"
                                        onClick={async () => {
                                            await signOut();
                                            navigate('/login');
                                        }}
                                    >
                                        <strong>{accountLabel}</strong>
                                    </Nav.Link>
                                </OverlayTrigger>
                            ) : (
                                <Nav.Link
                                    className="navbar-tabs"
                                    onClick={() => navigate('/login')}
                                >
                                    <strong>Login</strong>
                                </Nav.Link>
                            )}
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
            <Outlet />
        </>
    )
}

export default function App() {
    return (
        <>
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path='/' element={<Layout />}>
                            <Route index element={<LandingPage />} />
                            <Route path='login' element={<AuthPage />} />
                            <Route path='releases' element={<Releases />} />
                            <Route path='collection' element={<GameCollection />} />
                            <Route path='collection/:gameId/:gameTitle' element={<GameSummary />} />
                            <Route path='tracker' element={<TrackerPage/>}/>
                            <Route path='tracker/:gameId/:gameTitle' element={<TrackerSummary />} />
                        </Route>
                        <Route path='*' element={<ErrorPage />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </>
    )
}
