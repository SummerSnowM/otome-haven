import { useRef, useState, useEffect } from "react";
import { Badge, Button, Card, Col, Container, Form, Image, Ratio, Row, Stack } from "react-bootstrap";
import { Check2, Image as ImageIcon, Star, StarFill, StarHalf, Trash3 } from "react-bootstrap-icons";
import '../../css/GameCollection.css'
import axios from "axios";
import { BASE_URL_DEV } from "../../App";
import { UploadImages, FetchImages, DeleteImages } from "../../services/cloudinaryServices";

import Notification from "../Notification";
const RATINGS = [
    ["rating", "Overall Rating"],
    ["romance_rating", "Romance"],
    ["plot_rating", "Plot"],
];

const AVATAR_SIZE = { width: 80, height: 80 };

function Rating({ label, value = 0, editing, onChange }) {
    const score = Number(value) || 0;

    return (
        <Stack direction="horizontal" gap={2}>
            <span className="fw-bold">{label}:</span>
            <Stack direction="horizontal" gap={1}>
                {[1, 2, 3, 4, 5].map((n) => {
                    const Icon = score >= n ? StarFill : score >= n - 0.5 ? StarHalf : Star;
                    const icon = <Icon className={score >= n - 0.5 ? "game-stars text-warning" : "game-star-empty"} aria-hidden="true" />;

                    return editing ? (
                        // click once for a full star, again for a half
                        <Button
                            key={n}
                            variant="link"
                            className="p-0 lh-1"
                            aria-label={`Set ${label} to ${score === n ? n - 0.5 : n}`}
                            onClick={() => onChange(score === n ? n - 0.5 : n)}
                        >
                            {icon}
                        </Button>
                    ) : (
                        <span key={n}>{icon}</span>
                    );
                })}
            </Stack>
            <span className="fw-bold">{score > 0 ? score.toFixed(1) : "Not rated"}</span>
        </Stack>
    );
}

function CharacterCard({ character, onSave }) {
    const [showToast, setShowToast] = useState(false);
    const [message, setMessage] = useState("");
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(character);
    const { name, personality = [], description } = draft;

    const [cgs, setCgs] = useState([]);
    useEffect(() => {
        if (!character) return;
        const fetchCgs = async () => {
            const urls = await FetchImages(character?.game_id, character?.id);
            setCgs(urls);
        }
        fetchCgs();
    }, [character])
    const handleOpenToast = () => setShowToast(true);
    const handleCloseToast = () => setShowToast(false);

    const isCompleted = character.status === "completed";

    const update = (field, value) => setDraft((prev) => ({ ...prev, [field]: value }));

    const fileInput = useRef(null);

    const addCgs = async (files) => {
        const added = Array.from(files)
            .filter((file) => file.type.startsWith("image/"))
            .map((file) => ({ url: URL.createObjectURL(file), file })); // local preview only
        setDraft((prev) => ({ ...prev, cgs: [...(prev.cgs ?? []), ...added] }));
    };
    const shownCgs = editing ? [...cgs, ...(draft.cgs ?? [])] : cgs;

    const handleDelete = async (cg) => {
        // new CG, not uploaded yet: just remove the preview, the folder is not touched
        if (cg.file) {
            URL.revokeObjectURL(cg.url);
            setDraft((prev) => ({ ...prev, cgs: prev.cgs.filter((item) => item.url !== cg.url) }));
            return;
        }

        // saved CG: delete from the folder right away
        try {
            await DeleteImages(cg.public_id);
            setCgs(await FetchImages(character?.game_id, character?.id));
        } catch (error) {
            console.error(error);
            setMessage("Cloudinary CGs Delete Failed");
            handleOpenToast();
        }
    };

    const handleSave = async () => {
        console.log(draft.cgs);
        const data = {
            rating: draft.rating,
            romanceRating: draft.romance_rating,
            plotRating: draft.plot_rating,
            description: draft.description
        }

        try {
            const response = await axios.put(`${BASE_URL_DEV}/characters/description/${draft.id}`, data);
            if (response.status == 200) {
                setMessage("Character Description updated successfully.")
            } else {
                setMessage("Failed to Update Character Description.")
            }
        } catch (error) {
            console.error(error);
            setMessage("Database Error: Failed to update Character Description")
            handleOpenToast();
            return;
        }

        const { cgs: newCgs = [], ...saved } = draft;

        for (const cg of newCgs) {
            const response = await UploadImages(cg.file, character?.game_id, character?.id);
            if (response == null) {
                setMessage("Cloudinary CGs Upload Failed");
            }
        }
        setCgs(await FetchImages(character?.game_id, character?.id));
        setDraft(saved);
        handleOpenToast();
        onSave?.(saved); // updates the screen
        setEditing(false);
    };

    const toggleEdit = () => {
        if (editing) {
            // switching off without saving: discard pending uploads
            (draft.cgs ?? []).forEach((cg) => URL.revokeObjectURL(cg.url));
            setDraft((prev) => ({ ...prev, cgs: [] }));
        }
        setEditing(!editing);
    };

    return (
        <Card className="game-header border-0 shadow-sm mb-4">
            <Card.Body className="p-4">
                <div className="d-flex align-items-start gap-3 mb-3">
                    {character.imageUrl ? (
                        <Image src={character.imageUrl} alt={character.name} roundedCircle className="checklist-avatar" style={{ ...AVATAR_SIZE, objectPosition: "top" }} />
                    ) : (
                        // placeholder while there is no portrait
                        <div className="checklist-avatar rounded-circle d-flex align-items-center justify-content-center" style={AVATAR_SIZE} aria-hidden="true">
                            <ImageIcon size={24} />
                        </div>
                    )}
                    <div>
                        <Card.Title as="h2" className="gh-title mb-2">{name}</Card.Title>
                        <Stack direction="horizontal" gap={3} className="gh-subtitle flex-wrap">
                            <span>CV: {character.voice_actor || "Unknown"}</span>
                            {isCompleted && <Badge pill bg="" className="checklist-status game-badge-completed">Completed ✓</Badge>}
                        </Stack>
                    </div>
                    <Stack gap={2} className="ms-auto flex-grow-0 align-items-end text-nowrap">
                        <Stack direction="horizontal" gap={2}>
                            <Form.Label htmlFor="character-edit-mode" className="mb-0 fw-medium">Edit Mode</Form.Label>
                            <Form.Check
                                type="switch"
                                id="character-edit-mode"
                                className={editing ? "fs-4 mb-0 opacity-75" : "fs-4 mb-0"}
                                checked={editing}
                                onChange={toggleEdit}
                            />
                        </Stack>

                        {editing && (
                            <Button variant="add" className="d-flex align-items-center gap-2 rounded-3 px-4 py-2" onClick={handleSave}>
                                <Check2 size={18} aria-hidden="true" />
                                Save
                            </Button>
                        )}
                    </Stack>
                </div>

                <Stack direction="horizontal" gap={2} className="flex-wrap mb-3">
                    <span className="fw-bold">Personality:</span>
                    {personality.map((trait) => (
                        <Badge key={trait} pill bg="" className="game-pill fw-medium">{trait}</Badge>
                    ))}
                </Stack>

                <Stack direction="horizontal" gap={4} className="flex-wrap mb-4">
                    {RATINGS.map(([field, label]) => (
                        <Rating
                            key={field}
                            label={label}
                            value={draft[field]}
                            editing={editing}
                            onChange={(value) => update(field, value)}
                        />
                    ))}
                </Stack>

                <h3 className="fs-6 fw-bold mb-1">Character Description</h3>
                {editing ? (
                    <Form.Control
                        as="textarea"
                        rows={3}
                        className="mb-4"
                        aria-label="Character description"
                        value={description ?? ""}
                        onChange={(e) => update("description", e.target.value)}
                    />
                ) : (
                    <p className="fw-normal mb-4">{description || "No description yet."}</p>
                )}

                <h3 className="fs-6 fw-bold d-flex align-items-center gap-2 mb-3">
                    <ImageIcon aria-hidden="true" />
                    Route CG Memories
                </h3>

                {shownCgs.length === 0 && !editing ? (
                    <p className="fw-normal mb-0">No CGs yet.</p>
                ) : (
                    <Row xs={1} sm={3} className="g-3">
                        {shownCgs.map((cg, index) => (
                            <Col key={cg.public_id ?? cg.url ?? index}>
                                {/* wrapper so the button sits on the image's corner, not the column's */}
                                <div className="position-relative">
                                    <Ratio aspectRatio="16x9">
                                        <Image src={cg.url} alt={`${character.name} CG ${index + 1}`} rounded className="object-fit-cover shadow-sm" />
                                    </Ratio>

                                    {editing && (
                                        <Button
                                            variant="add"
                                            className="position-absolute top-0 end-0 m-2 d-flex p-2 rounded-circle opacity-75"
                                            aria-label={`Delete CG ${index + 1}`}
                                            onClick={() => handleDelete(cg)}
                                        >
                                            <Trash3 size={16} aria-hidden="true" />
                                        </Button>
                                    )}
                                </div>
                            </Col>
                        ))}

                        {/* upload box, always after the last CG */}
                        {editing && (
                            <Col>
                                <Ratio aspectRatio="16x9">
                                    <Button
                                        variant="game-tab"
                                        className="d-flex flex-column align-items-center justify-content-center p-1"
                                        style={{ borderStyle: "dashed" }}
                                        onClick={() => fileInput.current.click()}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            addCgs(e.dataTransfer.files);
                                        }}
                                    >
                                        <span className="checklist-accent"><ImageIcon size={22} aria-hidden="true" /></span>
                                        <span className="fw-bold">+ Upload Route CG</span>
                                        <span className="small game-card-muted">Drag CG here or click to browse</span>
                                    </Button>
                                </Ratio>
                            </Col>
                        )}
                    </Row>
                )}

                <Form.Control
                    ref={fileInput}
                    type="file"
                    accept="image/*"
                    multiple
                    className="d-none"
                    onChange={(e) => {
                        addCgs(e.target.files);
                        e.target.value = ""; // lets the same file be picked again
                    }}
                />
            </Card.Body>
            <Notification showToast={showToast} message={message} closeToast={handleCloseToast} title="Update Character Description" />

        </Card>
    );
}

export default function CharacterDescription({ character, onSave }) {
    if (!character) return null;
    return (
        <Container>
            <CharacterCard key={character.id ?? character.name} character={character} onSave={onSave} />
        </Container>
    );
}