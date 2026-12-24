import { Container, Button, Row, Col, Stack, Spinner } from 'react-bootstrap';
import { PlusLg } from 'react-bootstrap-icons';
import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import axios from 'axios';
import { BASE_URL_DEV, VNDB_URL } from '../App';

import AddGame from '../components/collection/AddGame';
import GameCard from '../components/collection/GameCard';
import Notification from '../components/Notification';

import '../App.css';
import '../css/GameCollection.css';

const FILTERS = ['All', 'Playing', 'Completed', 'Backlog'];

// Remembers covers already looked up, to avoid repeat VNDB requests
const coverCache = new Map();

// Get Game Thumbnail
async function getCover(title) {
    if (coverCache.has(title)) return coverCache.get(title);

    const { data } = await axios.post(`${VNDB_URL}/vn`, {
        filters: ['search', '=', title],
        fields: 'title, image.url',
        sort: 'searchrank',
        results: 1,
    });

    const url = data.results[0]?.image?.url ?? null;
    coverCache.set(title, url);
    return url;
}

export default function GameCollection() {
    const { userId, isLoaded } = useAuth();
    const [games, setGames] = useState([]);
    const [covers, setCovers] = useState({});
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    const location = useLocation();
    const [message] = useState(location.state?.message ?? '');
    const [showToast, setShowToast] = useState(Boolean(message));

    // Get game data from your backend
    useEffect(() => {
        if (!userId || !loading) return;

        axios.get(`${BASE_URL_DEV}/games/${userId}`)
            .then((response) => {
                const data = response.data.data ?? [];
                setGames(data.map((g) => ({ ...g, title: g.title ?? g.name ?? g.gameTitle })));
            })
            .catch((error) => console.error(error))
            .finally(() => setLoading(false));
    }, [loading, userId]);

    // Get a cover from VNDB for each game, one at a time
    useEffect(() => {
        let cancelled = false;

        async function loadCovers() {
            for (const game of games) {
                if (!game.title) continue;
                try {
                    const url = await getCover(game.title);
                    if (cancelled) return;
                    setCovers((prev) => ({ ...prev, [game.title]: url }));
                } catch (error) {
                    console.error(`No cover for ${game.title}`, error);
                }
            }
        }

        loadCovers();
        return () => { cancelled = true; };
    }, [games]);

    if (isLoaded && !userId) return <Navigate to='/login' replace />;

    // Filter game counts based on status
    const countFor = (status) =>
        status === 'All' ? games.length : games.filter((game) => game.status === status).length;
    const visibleGames = games.filter((game) => filter === 'All' || game.status === filter);

    return (
        <Container className='mt-4 mb-4'>
            <h1 className='text-center title'>My Games Collection</h1>
            <p className='text-center description'>Your personal collection of played games, route ratings and cherished memories</p>

            <Stack direction='horizontal' gap={2} className='flex-wrap mt-4'>
                {FILTERS.map((name) => (
                    <Button
                        key={name}
                        variant='filter'
                        className='rounded-pill'
                        active={filter === name}
                        aria-pressed={filter === name}
                        onClick={() => setFilter(name)}
                    >
                        {name} ({countFor(name)})
                    </Button>
                ))}

                <Button variant='add' className='ms-lg-auto d-flex align-items-center gap-2' onClick={() => setShowModal(true)}>
                    <PlusLg /> Add Game
                </Button>
            </Stack>

            {loading ? (
                <div className='text-center'>
                    <Spinner className='mt-3' style={{ color: '#E6B2BA' }} animation='border' />
                </div>
            ) : visibleGames.length === 0 ? (
                <p className='text-center mt-4'>
                    {games.length === 0 ? 'No games yet. Add your first game.' : 'No games in this list yet.'}
                </p>
            ) : (
                <Row xs={1} md={2} lg={3} className='g-3 mt-2'>
                    {visibleGames.map((game) => (
                        <Col key={game.id}>
                            <GameCard userId={userId} game={game} imageUrl={covers[game.title]} setLoading={setLoading} />
                        </Col>
                    ))}
                </Row>
            )}

            <AddGame
                showModal={showModal}
                closeModal={() => setShowModal(false)}
                onGameAdded={() => {
                    setFilter('All');   // so the new card isn't hidden by a filter
                    setLoading(true);   // fetches the games again
                }}
            />

            <Notification
                showToast={showToast}
                closeToast={() => setShowToast(false)}
                message={message}
                title="Remove Game from Collection"
            />
        </Container>
    );
}