import { Container, Card, Row, Col, Image, Badge, Dropdown, Button } from 'react-bootstrap';
import { StarFill, Star, Gear, Trash, Check, ChevronLeft, X, Plus, Dash } from 'react-bootstrap-icons';
import { GetGameThumbnail } from '../../services/vndbServices';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../css/GameCollection.css';
import axios from 'axios';
import { BASE_URL, BASE_URL_DEV } from '../../App';
import Notification from '../Notification';

// `value` is what gets sent to the backend, `badge` is the colour class from GameCollection.css
const PLAY_STATUSES = [
    { value: 'Completed', badge: 'game-badge-completed' },
    { value: 'Playing', badge: 'game-badge-playing' },
    { value: 'Backlog', badge: 'game-badge-backlog' },
];

// How much the + and - buttons change the playtime by
const PLAYTIME_STEP = 0.5;

// Accepts an array, or a comma-separated string like "iOS, Android"
const toList = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    return String(value).split(',').map((item) => item.trim()).filter(Boolean);
};

const Pill = ({ children }) => (
    <Badge as="span" pill bg="" className="game-pill fw-semibold">
        {children}
    </Badge>
);

const PillGroup = ({ label, items }) => (
    <div className="d-flex flex-wrap align-items-center gap-2">
        <span className="game-label">{label}:</span>
        {items.map((item) => <Pill key={item}>{item}</Pill>)}
    </div>
);

const Stars = ({ value }) => (
    <span className="game-stars d-inline-flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) =>
            n <= value
                ? <StarFill key={n} />
                : <Star key={n} className="game-star-empty" />
        )}
    </span>
);

const PlaytimeEditor = ({ initialValue, onSave, onCancel }) => {
    const [hours, setHours] = useState(String(initialValue ?? 0));
    const isValid = hours !== '' && !Number.isNaN(Number(hours));

    const step = (delta) => {
        const next = Math.max(0, (Number(hours) || 0) + delta);
        setHours(String(Math.round(next * 10) / 10));
    };

    const handleTyping = (e) => {
        // digits with at most one decimal point
        if (/^\d*\.?\d*$/.test(e.target.value)) setHours(e.target.value);
    };

    const save = () => {
        if (isValid) onSave(Number(hours));
    };

    return (
        <div className="px-2 pt-1 pb-2">
            <label htmlFor="playtime-hours" className="d-block mb-1 fw-medium">Hours played</label>
            <div className="d-flex gap-2">
                <div className="agm-stepper rounded-2">
                    <div className="agm-stepper-value align-items-center">
                        <input
                            id="playtime-hours"
                            className="w-100 text-start"
                            size={4}
                            inputMode="decimal"
                            autoComplete="off"
                            autoFocus
                            value={hours}
                            onChange={handleTyping}
                            onKeyDown={(e) => e.key === 'Enter' && save()}
                        />
                        <span>hrs</span>
                    </div>
                    <div className="d-flex flex-column gap-1 ms-2">
                        <button type="button" aria-label="Add hours" onClick={() => step(PLAYTIME_STEP)}>
                            <Plus aria-hidden="true" />
                        </button>
                        <button type="button" aria-label="Remove hours" onClick={() => step(-PLAYTIME_STEP)}>
                            <Dash aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <Button variant="filter" className="d-flex align-items-center gap-1 rounded-2" disabled={!isValid} onClick={save}>
                    <Check aria-hidden="true" />
                    Save
                </Button>
                <Button variant="game-tab" className="rounded-2 px-2" aria-label="Cancel" onClick={onCancel}>
                    <X aria-hidden="true" />
                </Button>
            </div>
        </div>
    );
};

const GameMenu = ({ status, playtime, onChangeStatus, onChangePlaytime, onDelete }) => {
    const [show, setShow] = useState(false);
    const [showStatus, setShowStatus] = useState(false);
    const [editingPlaytime, setEditingPlaytime] = useState(false);

    // Every time the menu opens or closes, collapse both sections
    const handleToggle = (nextShow) => {
        setShow(nextShow);
        setShowStatus(false);
        setEditingPlaytime(false);
    };

    const handleSavePlaytime = (hours) => {
        handleToggle(false);
        onChangePlaytime(hours);
    };

    const itemClass = 'd-flex align-items-center gap-2 fw-medium';

    return (
        <Dropdown align="end" show={show} onToggle={handleToggle}>
            <Dropdown.Toggle
                variant="light"
                id="game-menu"
                className="game-menu-btn d-flex align-items-center justify-content-center gap-1 p-0"
                aria-label="More options"
            >
                <span className="game-dot rounded-circle" />
                <span className="game-dot rounded-circle" />
                <span className="game-dot rounded-circle" />
            </Dropdown.Toggle>

            <Dropdown.Menu className="checklist-menu game-menu">
                <div
                    className="position-relative"
                    onMouseEnter={() => setShowStatus(true)}
                    onMouseLeave={() => setShowStatus(false)}
                >
                    <Dropdown.Item
                        as="button"
                        type="button"
                        className={itemClass}
                        aria-haspopup="true"
                        aria-expanded={showStatus}
                        onClick={(e) => {
                            e.stopPropagation(); // keeps the main menu open
                            setShowStatus(true);
                        }}
                    >
                        <Gear aria-hidden="true" />
                        Change Play Status
                        <ChevronLeft className="ms-auto" aria-hidden="true" />
                    </Dropdown.Item>

                    {/* Opens to the left, because the main menu sits at the right edge */}
                    {showStatus && (
                        <div className="dropdown-menu show checklist-menu top-0 end-100">
                            {PLAY_STATUSES.map(({ value, badge }) => (
                                <Dropdown.Item
                                    key={value}
                                    as="button"
                                    type="button"
                                    className="d-flex align-items-center justify-content-between gap-3"
                                    aria-current={value === status ? 'true' : undefined}
                                    onClick={() => onChangeStatus(value)}
                                >
                                    <Badge as="span" pill bg="" className={`checklist-option ${badge}`}>
                                        {value}
                                    </Badge>
                                    {value === status && <Check className="checklist-accent" aria-hidden="true" />}
                                </Dropdown.Item>
                            ))}
                        </div>
                    )}
                </div>

                <div className={editingPlaytime ? 'game-menu-expanded mx-2 rounded-3' : undefined}>
                    <Dropdown.Item
                        as="button"
                        type="button"
                        className={`${itemClass} ${editingPlaytime ? 'px-2 rounded-3' : ''}`}
                        aria-expanded={editingPlaytime}
                        onClick={(e) => {
                            e.stopPropagation(); // keeps the main menu open
                            setEditingPlaytime((open) => !open);
                        }}
                    >
                        <Gear aria-hidden="true" />
                        Change Playtime Hours
                    </Dropdown.Item>

                    {editingPlaytime && (
                        <PlaytimeEditor
                            initialValue={playtime}
                            onSave={handleSavePlaytime}
                            onCancel={() => setEditingPlaytime(false)}
                        />
                    )}
                </div>
                <Dropdown.Divider />
                <Dropdown.Item as="button" type="button" className={`${itemClass} game-menu-delete`} onClick={onDelete}>
                    <Trash aria-hidden="true" />
                    Delete from Collection
                </Dropdown.Item>
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default function GameHeader({ game, type }) {
    const [imageUrl, setImageUrl] = useState('');
    const { id, name, developer, genre, platform, rating, status, playtime } = game?.data?.[0] ?? {};
    const [updated, setUpdated] = useState({});
    const [progress, setProgress] = useState({});
    const [operation, setOperation] = useState("");
    const [showToast, setShowToast] = useState(false);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const isCollection = type === 'collection';
    const isTracker = type === 'tracker';

    // Endings and choices for the current game (0 until loaded)
    const { endings = 0, choices = 0 } = progress.id === id ? progress : {};

    // Show newly saved values without reloading the page
    const saved = updated.id === id ? updated : {};
    const currentStatus = saved.status ?? status;
    const currentPlaytime = saved.playtime ?? playtime;
    const remember = (changes) =>
        setUpdated((prev) => ({ ...(prev.id === id ? prev : {}), id, ...changes }));

    const handleOpenToast = () => setShowToast(true);
    const handleCloseToast = () => setShowToast(false);

    const handleChangeStatus = async (newStatus) => {
        if (newStatus === currentStatus) return;
        setOperation("Update Play Status");
        try {
            await axios.put(`${BASE_URL_DEV}/games/status/${id}`, { status: newStatus });
            remember({ status: newStatus });
            setMessage("Game's Play Status successfully updated.");
        } catch (error) {
            console.error(error);
            setMessage("Failed to Update Game's Play Status");
        }
        handleOpenToast();
    };

    const handleChangePlaytime = async (newPlaytime) => {
        setOperation("Update Playtime");
        try {
            await axios.put(`${BASE_URL_DEV}/games/hours/${id}`, { hours: newPlaytime })
            remember({ playtime: newPlaytime });
            setMessage("Game's Playtime successfully updated.");
        } catch (error) {
            console.error(error);
            setMessage("Failed to Update Game's Playtime");
        }
        handleOpenToast();
    };

    const handleDelete = async () => {
        try {
            setOperation("Delete Game from Collection");
            const response = await axios.delete(`${BASE_URL_DEV}/games/${id}`);
            navigate('/collection', {
                state: { message: response.data?.message ?? "Game Successfully Deleted from Collection" }
            });
        } catch (error) {
            console.error(error);
            setMessage("Failed to Delete Game from Collection");
            handleOpenToast();
        }
    };

    useEffect(() => {
        if (!name) return;
        let ignore = false;

        async function getCover() {
            const url = await GetGameThumbnail(name);
            if (!ignore) setImageUrl(url);
        }
        getCover();

        return () => { ignore = true; };
    }, [name]);

    // Endings discovered and choices logged, only needed on the tracker
    useEffect(() => {
        if (!isTracker || !id) return;
        let ignore = false;

        async function getProgress() {
            try {
                // TODO: add your endings API
                // const endingsRes = await axios.get(`${BASE_URL_DEV}/YOUR_ENDINGS_ENDPOINT/${id}`);

                // TODO: add your choices API
                // const choicesRes = await axios.get(`${BASE_URL_DEV}/YOUR_CHOICES_ENDPOINT/${id}`);

                // TODO: uncomment, and match these to what your APIs return
                // if (!ignore) setProgress({ id, endings: endingsRes.data.data, choices: choicesRes.data.data });
            } catch (error) {
                console.error(error);
            }
        }
        getProgress();

        return () => { ignore = true; };
    }, [isTracker, id]);

    const ratingValue = Number(rating) || 0;

    return (
        <Container fluid className="px-4 py-2">
            <Card className="game-header border-0 shadow-sm rounded-3">
                <Card.Body className="p-3 px-md-4">
                    <Row className="align-items-center flex-nowrap g-3">
                        {/* Cover */}
                        <Col xs="auto">
                            {imageUrl
                                ? <Image src={imageUrl} alt={`${name} cover`} rounded className="game-cover shadow-sm" />
                                : <div className="game-cover rounded bg-secondary-subtle" />}
                        </Col>

                        {/* Details */}
                        <Col className="game-info">
                            <div className="gh-title" role="heading" aria-level={1}>{name}</div>
                            <div className="gh-subtitle mb-3">
                                {developer} • {currentStatus} ✦
                            </div>

                            <div className="d-flex flex-wrap column-gap-4 row-gap-2 mb-2">
                                <PillGroup label="Platforms" items={toList(platform)} />
                                <PillGroup label="Genres" items={toList(genre)} />
                            </div>

                            <div className="d-flex flex-wrap gap-3">
                                {(isCollection || isTracker) && (
                                    <Pill>
                                        {isCollection ? (
                                            <span className="d-inline-flex align-items-center gap-2">
                                                Overall Rating:
                                                <Stars value={ratingValue} />
                                                {rating ?? '-'}
                                            </span>
                                        ) : (
                                            `${endings} Endings Discovered • ${choices} Choices Logged`
                                        )}
                                    </Pill>
                                )}

                                <Pill>Playtime: {currentPlaytime} hrs</Pill>
                            </div>
                        </Col>

                        {/* 3 dots menu */}
                        {isCollection && (
                            <Col xs="auto">
                                <GameMenu
                                    status={currentStatus}
                                    playtime={currentPlaytime}
                                    onChangeStatus={handleChangeStatus}
                                    onChangePlaytime={handleChangePlaytime}
                                    onDelete={handleDelete}
                                />
                            </Col>
                        )}
                    </Row>
                </Card.Body>
            </Card>

            <Notification showToast={showToast} closeToast={handleCloseToast} message={message} title={operation} />
        </Container>
    );
}