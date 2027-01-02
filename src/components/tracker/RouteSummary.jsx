import { useEffect, useState } from "react";
import { Accordion, Alert, Badge, Card, Col, Container, ListGroup, Row, Spinner, Stack } from "react-bootstrap";
import { BASE_URL, BASE_URL_DEV } from "../../App";
import axios from 'axios';
import '../../css/Tracker.css';

// Ending types, listed in the order the columns appear
const ENDING_TYPES = {
    best: { icon: "🏆", order: 1 },
    good: { icon: "💗", order: 2 },
    bad: { icon: "⚠️", order: 3 },
};

// Reuses the status colours already in Tracker.css
const STATUS = {
    completed: { label: "Completed ✓", className: "tracker-status--completed" },
    playing: { label: "In Progress", className: "tracker-status--playing" },
    backlog: { label: "Backlog", className: "tracker-status--backlog" },
};

// Open book with a heart on the right page
function BookHeartIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9e3759"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 5.5C6 3.8 9 4.8 12 7c3-2.2 6-3.2 9-1.5V18c-3-1.2-6 0-9 2.5C9 18 6 16.8 3 18Z" />
            <path d="M12 7v13.5" />
            <path fill="#9e3759" strokeWidth="0.5" d="M16.3 13l-1.6-1.6a1.1 1.1 0 0 1 1.6-1.5 1.1 1.1 0 0 1 1.6 1.5Z" />
        </svg>
    );
}

function EndingColumn({ ending }) {
    const type = ENDING_TYPES[ending.type] ?? ENDING_TYPES.good;

    return (
        <Card className="route-ending h-100">
            <Card.Body className="p-2">
                <Badge pill bg="" className={`route-badge route-badge--${ending.type} mb-3`}>
                    {type.icon} {ending.title}
                </Badge>

                <ListGroup className="gap-2">
                    {(ending.choices ?? []).map((choice, index) => (
                        <ListGroup.Item key={choice.id} className="route-choice">
                            <span className="tracker-muted me-1">#{index + 1}</span>
                            {choice.text}
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            </Card.Body>
        </Card>
    );
}

export default function RouteSummary({ game }) {
    const [characters, setCharacters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!game?.id) return;

        const getCharacters = async () => {
            setLoading(true);
            setError("");
            try {
                const response = await axios.get(`${BASE_URL_DEV}/characters/${game.id}`);
                setCharacters(response.data.data ?? []);
                // TODO: fetch endings and choices here, then attach them
                // to each character as character.endings[].choices[]
            } catch {
                setError("Could not load characters. Please refresh.");
            } finally {
                setLoading(false);
            }
        };
        getCharacters();
    }, [game?.id]);

    const renderContent = () => {
        if (loading) return <Spinner animation="border" className="d-block mx-auto" />;
        if (error) return <Alert variant="danger">{error}</Alert>;
        if (!characters.length) return <p className="tracker-muted mb-0">No characters yet.</p>;

        return (
            <Accordion className="route-accordion d-flex flex-column gap-2" defaultActiveKey={String(characters[0].id)}>
                {characters.map((character) => {
                    const status = STATUS[character.status] ?? STATUS.backlog;
                    const endings = [...(character.endings ?? [])].sort(
                        (a, b) => ENDING_TYPES[a.type]?.order - ENDING_TYPES[b.type]?.order
                    );

                    return (
                        <Accordion.Item key={character.id} eventKey={String(character.id)}>
                            <Accordion.Header>
                                <Stack direction="horizontal" gap={2} className="flex-wrap">
                                    <span className="fw-semibold">{character.name}</span>
                                    <Badge pill bg="" className={`route-badge ${status.className}`}>
                                        {status.label}
                                    </Badge>
                                    <Badge pill bg="" className="route-badge route-count">
                                        {endings.length} Runs / Endings
                                    </Badge>
                                </Stack>
                            </Accordion.Header>

                            <Accordion.Body className="p-3">
                                {endings.length ? (
                                    <Row xs={1} md={3} className="g-3">
                                        {endings.map((ending) => (
                                            <Col key={ending.id}>
                                                <EndingColumn ending={ending} />
                                            </Col>
                                        ))}
                                    </Row>
                                ) : (
                                    <p className="tracker-muted mb-0">No endings recorded yet.</p>
                                )}
                            </Accordion.Body>
                        </Accordion.Item>
                    );
                })}
            </Accordion>
        );
    };

    return (
        <Container className="py-3">
            <Card className="tracker-card">
                <Card.Body>
                    <Card.Title as="h2" className="tracker-title fs-4 fw-semibold mb-3 d-flex align-items-center gap-2">
                        <BookHeartIcon />
                        Route Choice Logbook
                    </Card.Title>
                    {renderContent()}
                </Card.Body>
            </Card>
        </Container>
    );
}