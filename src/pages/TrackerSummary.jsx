import { Button, Col, Container, Row, Stack, Spinner } from "react-bootstrap";
import { ArrowLeft, Check2, LockFill, StarFill } from "react-bootstrap-icons";
import {useState, useEffect} from "react";
import {useParams, Link} from "react-router-dom";
import { useAuth } from '@clerk/react';
import { BASE_URL_DEV } from "../App";
import axios from "axios";
import GameHeader from '../components/collection/GameHeader';
import RouteSuummary from "../components/tracker/RouteSummary";
import RouteDescription from "../components/tracker/RouteDescription";

export default function TrackerSummary() {
    const [cover, setCover] = useState("");
    const { gameId, gameTitle } = useParams();
    const { userId } = useAuth();
    const [game, setGame] = useState({});
    const [characters, setCharacters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overall");

    // the character whose tab is open (undefined on "overall")
    const selectedCharacter = characters.find((c) => c.id === activeTab);

    // turns whatever the API gives into an array
    const toList = (value) => {
        if (Array.isArray(value)) return value;
        if (typeof value !== "string") return [];

        try {
            const parsed = JSON.parse(value);   // handles '["Kind","Calm"]'
            if (Array.isArray(parsed)) return parsed;
        } catch {
        // not JSON, so treat it as comma-separated
        }

        return value.split(",").map((item) => item.trim()).filter(Boolean);
    };

    // makes sure personality.map always works
    const normalizeCharacter = (character) => ({
        ...character,
        personality: toList(character.personality),
    });

    useEffect(() => {
        let ignore = false;

        // clear the previous game
        setLoading(true);
        setActiveTab("overall");
        setGame({});
        setCharacters([]);

        // Get Specific Game Detail
        const gameRequest = axios.get(`${BASE_URL_DEV}/games/single/${gameId}`)
            .then((response) => { if (!ignore) setGame(response.data); })
            .catch((error) => console.error(error));

        // Get All Characters for The Game
        const characterRequest = axios.get(`${BASE_URL_DEV}/characters/${gameId}`)
            .then((response) => {
                if (!ignore) setCharacters((response.data.data ?? []).map(normalizeCharacter));
            })
            .catch((error) => console.error(error));

        // Stop loading only after both requests finish
        Promise.all([gameRequest, characterRequest])
            .finally(() => { if (!ignore) setLoading(false); });

        return () => { ignore = true; };
    }, [gameId])

    return (
        <Container>
            {!loading ? (
                <>
                    <GameHeader game={game} type="tracker"/>

                    {/* Outer row never wraps, so Back to Collection stays top right */}
                    <Stack direction="horizontal" gap={3} className="align-items-start my-3">
                        {/* Only the tabs wrap */}
                        <Stack direction="horizontal" gap={2} className="flex-wrap">
                            <Button
                                variant="game-tab"
                                size="sm"
                                className="rounded-pill px-3"
                                active={activeTab === "overall"}
                                aria-pressed={activeTab === "overall"}
                                onClick={() => setActiveTab("overall")}
                            >
                                Overall Game
                            </Button>

                            {characters.map((character) => {
                                const isLocked = character.status === "locked";

                                return (
                                    <Button
                                        key={character.id}
                                        variant="game-tab"
                                        size="sm"
                                        className="rounded-pill px-3 d-flex align-items-center gap-2"
                                        active={activeTab === character.id}
                                        aria-pressed={activeTab === character.id}
                                        onClick={() => setActiveTab(character.id)}
                                        disabled={isLocked}
                                    >
                                        {character.name}

                                        {isLocked ? (
                                            <LockFill aria-label="Locked" />
                                        ) : (
                                            <Check2 aria-label="Completed" />
                                        )}
                                    </Button>
                                );
                            })}
                        </Stack>

                        <Button
                            as={Link}
                            to="/tracker"
                            variant="game-tab"
                            size="sm"
                            className="rounded-pill px-3 ms-auto flex-shrink-0 d-flex align-items-center gap-2"
                            aria-label="Back to Tracker"
                        >
                            <ArrowLeft aria-hidden="true" />
                            {/* arrow only on phones, to leave room for the tabs */}
                            <span className="d-none d-sm-inline">Back to Tracker</span>
                        </Button>
                    </Stack>

                    {/* Content on the left, checklist on the right (stacks below lg) */}
                    <Row className="g-3 mb-3">
                        <Col lg={7} xl={8}>
                            {activeTab === "overall" ? (
                                <RouteSuummary game={game.data[0]}/>
                            ) : (
                                <RouteDescription character={selectedCharacter} />
                            )}
                        </Col>
                    </Row>
                </>
            ) : (
                <div className="text-center">
                    <Spinner className='mt-3' style={{ color: '#E6B2BA' }} animation='border' />
                </div>
            )}
        </Container>
    )
}