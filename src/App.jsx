import { Navbar, Container, Nav, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Routes, Route, BrowserRouter, Link, Outlet, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { Provider } from 'react-redux';
import { useClerk } from '@clerk/react';
import store from './store'
import { AuthProvider } from './components/AuthProvider';
import { AuthContext } from './contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

import AuthPage from './pages/AuthPage';
import Releases from './pages/Releases';
import Library from './pages/Library';
import Memories from './pages/Memories';
import Characters from './pages/Characters';
import GameProfile from './pages/GameProfile';
import CharacterProfile from './pages/CharacterProfile';
import LandingPage from './pages/LandingPage';
import Tracker from './pages/Tracker';
import GameTrack from './pages/GameTrack';
import CharacterTrack from './pages/CharacterTrack';
import GameCollection from './pages/GameCollection';
import ErrorPage from './pages/ErrorPage';
import GameSummary from './pages/GameSummary';


export const BASE_URL = `https://otome-haven-api.vercel.app`;
export const VNDB_URL = `https://api.vndb.org/kana`;
export const BASE_URL_DEV = `http://localhost:5000`;

function Layout() {
    const { currentUser } = useContext(AuthContext);
    const navigate = useNavigate();
    // const auth = getAuth();
    // const dispatch = useDispatch();
    // const users = useSelector((state) => state.users.users);
    const { signOut } = useClerk();

    const accountLabel =
        currentUser?.username ||
        currentUser?.fullName ||
        currentUser?.primaryEmailAddress?.emailAddress ||
        'Account';

    // useEffect(() => {
    //     if (currentUser?.uid) {
    //         dispatch(fetchUser({ userId: currentUser?.uid }));
    //     }
    // }, [currentUser, dispatch]);

    // console.log(users);

    return (
        <>
            <Navbar expand="md" className="navbar">
                <Container>
                    <Navbar.Brand className="navbar-title" as={Link} to='/'><strong>Otome Haven 🌸</strong></Navbar.Brand>
                    <Navbar.Toggle aria-controls='main-navbar' />
                    <Navbar.Collapse className='justify-content-end' id='main-navbar'>
                        <Nav>
                            <Nav.Link className="navbar-tabs" as={Link} to='/releases'><strong>Releases</strong></Nav.Link>
                            <Nav.Link className="navbar-tabs" as={Link} to='/memories'><strong>Memories</strong></Nav.Link>
                            <Nav.Link className="navbar-tabs" as={Link} to='/games'><strong>Library</strong></Nav.Link>
                            <Nav.Link className="navbar-tabs" as={Link} to='/tracker'><strong>Tracker</strong></Nav.Link>
                            <Nav.Link className="navbar-tabs" as={Link} to='/collection'><strong>Collection</strong></Nav.Link>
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
                <Provider store={store}>
                    <BrowserRouter>
                        <Routes>
                            <Route path='/' element={<Layout />}>
                                <Route index element={<LandingPage />} />
                                <Route path='login' element={<AuthPage />} />
                                <Route path='games' element={<Library />} />
                                <Route path='memories' element={<Memories />} />
                                <Route path='memories/:userId/:gameId/:id' element={<GameProfile />} />
                                <Route path='memories/:userId/:gameId/:charId/:id' element={<CharacterProfile />} />
                                <Route path='tracker' element={<Tracker />} />
                                <Route path='tracker/:userId/:gameId/:id' element={<GameTrack />} />
                                <Route path='tracker/:id' element={<CharacterTrack />} />
                                <Route path='characters/:userId/:gameId/:imgId' element={<Characters />} />
                                <Route path='releases' element={<Releases />} />
                                <Route path='news' element={<Navigate to='/releases' replace />} />
                                <Route path='collection' element={<GameCollection />} />
                                <Route path='collection/:gameId/:gameTitle' element={<GameSummary />} />
                            </Route>
                            <Route path='*' element={<ErrorPage />} />
                        </Routes>
                    </BrowserRouter>
                </Provider>
            </AuthProvider>
        </>
    )
}
