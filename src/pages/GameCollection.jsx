import { Container, Button, Row, Col, Stack } from 'react-bootstrap';
import { PlusLg } from 'react-bootstrap-icons';
import { useState, useContext } from 'react';
import { Navigate } from 'react-router-dom';

import { AuthContext } from '../contexts/AuthContext';
import AddGame from '../components/collection/AddGame';

import '../App.css';
import '../css/GameCollection.css';

const FILTERS = ['All', 'Playing', 'Completed', 'Backlog'];

export default function GameCollection() {
    const { currentUser } = useContext(AuthContext);
    const [games, setGames] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState('All');

    // All hooks (useState, useEffect, etc.) must stay above this line
    if (!currentUser) return <Navigate to='/login' replace />;

    const countFor = (status) =>
        status === 'All' ? games.length : games.filter((game) => game.status === status).length;

    const visibleGames = games.filter((game) => filter === 'All' || game.status === filter);

    const handleAddGame = (newGame) => {
        setGames((prev) =>
            prev.some((game) => game.id === newGame.id) ? prev : [...prev, newGame]
        );
    };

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

            {visibleGames.length === 0 ? (
                <p className='text-center mt-4'>
                    {games.length === 0 ? 'No games yet. Add your first game.' : 'No games in this list yet.'}
                </p>
            ) : (
                <Row xs={1} md={2} lg={3} className='g-3 mt-2'>
                    {visibleGames.map((game) => (
                        <Col key={game.id}>{game.title}</Col>
                    ))}
                </Row>
            )}

            <AddGame
                showModal={showModal}
                closeModal={() => setShowModal(false)}
                onAdd={handleAddGame}
            />
        </Container>
    );
}