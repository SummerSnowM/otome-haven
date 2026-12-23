import { useState, useEffect, useContext } from "react";
import { Container, Row, Col, Spinner } from 'react-bootstrap';
import { Navigate } from "react-router-dom";
import axios from 'axios';
import '../css/Releases.css';

import LatestRelease from "../components/releases/LatestRelease";
import { AuthContext } from "../contexts/AuthContext";

const VNDB_URL = 'https://api.vndb.org/kana/vn';

export default function Releases() {
    const { currentUser } = useContext(AuthContext);
    const [latestGames, setLatestGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        // show games released from 6 months ago onwards
        const pastDate = new Date();
        pastDate.setMonth(pastDate.getMonth() - 6);
        const since = pastDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });

        const data = {
            filters: ["and",
                ["developer", "=", ["id", "=", "p589"]],
                ["released", ">=", since]
            ],
            fields: "id, title, image.url, platforms, description, released",
            results: 20,
            sort: "released",
            reverse: true
        };

        axios.post(VNDB_URL, data)
            .then((response) => setLatestGames(response.data.results))
            .catch((err) => {
                console.error(err);
                setError(true);
            })
            .finally(() => setLoading(false));
    }, []);

    if (!currentUser) return <Navigate to='/login' replace />;

    const renderGames = () => {
        if (loading) return <Spinner style={{ color: '#E6B2BA' }} animation="border" />;
        if (error) return <p className='text-center releases-description'>Couldn’t load the games. Please refresh the page.</p>;
        if (latestGames.length === 0) return <p className='text-center releases-description'>No games found.</p>;

        return (
            <Row xs={1} md={2} lg={3} className="g-3 w-100 mx-0">
                {latestGames.map((game) => (
                    <Col key={game.id}>
                        <LatestRelease game={game} />
                    </Col>
                ))}
            </Row>
        );
    };

    return (
        <Container className='mt-4 mb-4'>
            <h1 className='text-center releases-title'>Upcoming Releases</h1>
            <p className='text-center releases-description'>Discover and track the upcoming otome games on Nintendo Switch</p>
            <div className='d-flex justify-content-center mt-3'>
                {renderGames()}
            </div>
        </Container>
    );
}