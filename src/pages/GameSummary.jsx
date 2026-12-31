import { Button, Col, Container, Row, Stack } from "react-bootstrap";
import { ArrowLeft, Check2, LockFill, StarFill } from "react-bootstrap-icons";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BASE_URL_DEV } from "../App";
import { useAuth } from '@clerk/react';
import axios from "axios";
import GameHeader from "../components/collection/GameHeader";
import GameDescription from "../components/collection/GameDescription";
import ChecklistCard from "../components/collection/ChecklistCard";
import CharacterDescription from "../components/collection/CharacterDescription";
import '../css/GameCollection.css';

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

export default function GameSummary() {
    const [cover, setCover] = useState("");
    const { gameId, gameTitle } = useParams();
    const { userId } = useAuth();
    const [game, setGame] = useState({});
    const [characters, setCharacters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overall");

    // the character whose tab is open (undefined on "overall")
    const selectedCharacter = characters.find((c) => c.id === activeTab);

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

    // shared by the tabs and the checklist
    const applyStatus = (characterId, status) => {
        setCharacters((prev) => prev.map((c) => (c.id === characterId ? { ...c, status } : c)));

        // leave the tab if its route is no longer completed
        if (status !== "completed") {
            setActiveTab((tab) => (tab === characterId ? "overall" : tab));
        }
    };

    const handleStatusChange = async (characterId, status) => {
        const previous = characters.find((c) => c.id === characterId)?.status;
        if (status === previous) return;

        applyStatus(characterId, status);   // update the screen straight away

        // TODO: update character status API (change the URL and body to match yours)
        // try {
        //     await axios.patch(`${BASE_URL_DEV}/characters/${characterId}/status`, { userId, status });
        // } catch (error) {
        //     console.error(error);
        //     applyStatus(characterId, previous);   // undo if saving fails
        // }
    };

    // runs when Edit Mode is switched off
    const saveCharacter = (updated) => {
        const character = normalizeCharacter(updated);
        setCharacters((prev) => prev.map((c) => (c.id === character.id ? character : c)));
        // TODO: send the changes to your API
    };

    return (
        <Container>
            {!loading ? (
                <>
                    <GameHeader game={game} />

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
                                // TODO: GET characters API should return status: "completed" | "inProgress" | "locked"
                                const isLocked = character.status !== "completed";
                                // TODO: GET characters API should return rating (0 until the user rates the route)
                                const rating = Number(character.rating) || 0;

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
                                            <>
                                                <span className="d-inline-flex align-items-center gap-1">
                                                    <StarFill size={11} aria-label="Rating" />
                                                    {rating.toFixed(1)}
                                                </span>
                                                <Check2 aria-label="Completed" />
                                            </>
                                        )}
                                    </Button>
                                );
                            })}
                        </Stack>

                        <Button
                            as={Link}
                            to="/collection"
                            variant="game-tab"
                            size="sm"
                            className="rounded-pill px-3 ms-auto flex-shrink-0 d-flex align-items-center gap-2"
                            aria-label="Back to Collection"
                        >
                            <ArrowLeft aria-hidden="true" />
                            {/* arrow only on phones, to leave room for the tabs */}
                            <span className="d-none d-sm-inline">Back to Collection</span>
                        </Button>
                    </Stack>

                    {/* Content on the left, checklist on the right (stacks below lg) */}
                    <Row className="g-3 mb-3">
                        <Col lg={7} xl={8}>
                            {activeTab === "overall" ? (
                                <GameDescription game={game} />
                            ) : (
                                <CharacterDescription character={selectedCharacter} onSave={saveCharacter} />
                            )}
                        </Col>

                        <Col lg={5} xl={4}>
                            <ChecklistCard characters={characters} onStatusChange={handleStatusChange} />
                        </Col>
                    </Row>
                </>
            ) : (
                <p>Loading...</p>
            )}

        </Container>
    )
}