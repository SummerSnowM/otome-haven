import { Container, Modal, Button, Spinner } from 'react-bootstrap';
import { Search, People, Calendar, Display, Star, StarFill, Stars, DashLg, PlusLg } from 'react-bootstrap-icons';
import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/react';
import Notification from '../Notification.jsx';
import axios from 'axios';

import { VNDB_URL, BASE_URL_DEV } from '../../App.jsx';
const STATUSES = ['Playing', 'Completed', 'Backlog'];
const PLATFORMS = {
    win: 'Windows', mac: 'macOS', lin: 'Linux', web: 'Web', ios: 'iOS', and: 'Android',
    psp: 'PSP', psv: 'PS Vita', ps3: 'PS3', ps4: 'PS4', ps5: 'PS5', swi: 'Nintendo Switch',
};
const PETALS = [0, 72, 144, 216, 288];

// Removes VNDB formatting codes and hidden spoiler text
const cleanText = (text) => (text || '')
    .replace(/\[spoiler\][\s\S]*?\[\/spoiler\]/gi, '')
    .replace(/\[url=[^\]]*\]|\[\/url\]/gi, '')
    .replace(/\[\/?(b|i|u|s|quote|code|raw)\]/gi, '')
    .trim();

// Fetch Characters and Games from search result
async function findGame(search, signal) {
    const { data } = await axios.post(`${VNDB_URL}/vn`, {
        filters: ['search', '=', search],
        fields: 'title, alttitle, released, image.url, developers.name, tags.name, tags.rating, tags.spoiler, tags.category, platforms, description, va.staff.name, va.character.id, va.character.name',
        sort: 'searchrank',
        results: 1,
    }, { signal });

    const vn = data.results[0];
    if (!vn) return null;

    // Character details and roles come from a separate request
    const details = await axios.post(`${VNDB_URL}/character`, {
        filters: ['vn', '=', ['id', '=', vn.id]],
        fields: 'name, description, vns.id, vns.role, traits.name, traits.group_name',
        results: 100,
    }, { signal })
        .then((res) => res.data.results)
        .catch((error) => {
            if (!signal.aborted) console.error('VNDB /character failed:', error.response?.data || error.message);
            return [];
        });

    const detailsById = new Map(details.map((c) => [c.id, c]));

    // One entry per character (a character can have more than one voice actor)
    const characters = new Map();
    (vn.va || []).forEach(({ character, staff }) => {
        const info = detailsById.get(character.id);
        if (!info?.vns.some((v) => v.id === vn.id && v.role === 'primary')) return;
        const personality = (info?.traits || [])
            .filter((t) => t.group_name === 'Personality')
            .map((t) => t.name)
            .join(', ');

        characters.set(character.id, {
            name: character.name,
            voice_actor: staff.name,
            personality,
            description: cleanText(info?.description),
        });
    });

    // Routes are estimated from the game's primary characters
    const routes = details
        .filter((c) => c.vns.some((v) => v.id === vn.id && v.role === 'primary'))
        .map((c) => c.name);

    return {
        id: vn.id,
        title: vn.title,
        japaneseTitle: vn.alttitle,
        coverUrl: vn.image?.url,
        developer: vn.developers.map((d) => d.name).join(' / ') || 'Unknown',
        releaseYear: vn.released?.slice(0, 4) || 'Unknown',
        platform: vn.platforms.map((p) => PLATFORMS[p] || p.toUpperCase()),
        genre: vn.tags
            .filter((t) => t.category === 'cont' && t.spoiler === 0)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3)
            .map((t) => t.name),
        synopsis: cleanText(vn.description) || "",
        routes,
        characters: [...characters.values()],
    };
}

function Blossoms() {
    const flower = (x, y, s) => (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            {PETALS.map((a) => (
                <path key={a} transform={`rotate(${a})`} fill='#f2bfcb'
                    d='M0 0C-9-5-12-17-5-21L0-17L5-21C12-17 9-5 0 0Z' />
            ))}
            <circle r='3.5' fill='#d9748c' />
        </g>
    );
    return (
        <svg className='agm-blossoms' viewBox='0 0 150 150' aria-hidden='true'>
            <path d='M150 8Q105 25 72 22M132 16Q128 65 140 112' fill='none' stroke='#c99a94' strokeWidth='2' />
            {flower(112, 30, 1.25)}
            {flower(70, 22, 0.7)}
            {flower(140, 66, 0.9)}
            {flower(134, 116, 0.55)}
        </svg>
    );
}

export default function AddGame({ showModal, closeModal, onGameAdded }) {
    const { userId } = useAuth();
    const [query, setQuery] = useState('');
    const [game, setGame] = useState(null);
    const [searchState, setSearchState] = useState('idle'); // idle | loading | empty | error
    const [status, setStatus] = useState('Playing');
    const [rating, setRating] = useState(0);
    const [playtime, setPlaytime] = useState('');
    const [saving, setSaving] = useState(false);

    const [showToast, setShowToast] = useState(false);
    const [message, setMessage] = useState("");

    const handleOpenToast = () => setShowToast(true);
    const handleCloseToast = () => setShowToast(false);

    // Search Game 600ms after the user stops typing
    useEffect(() => {
        const search = query.trim();
        if (search.length < 2) return;

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const result = await findGame(search, controller.signal);
                if (controller.signal.aborted) return;
                setGame(result);
                setSearchState(result ? 'idle' : 'empty');
            } catch {
                if (!controller.signal.aborted) setSearchState('error');
            }
        }, 600);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    const handleQueryChange = (e) => {
        const value = e.target.value;
        if (value.trim() !== query.trim()) {
            setGame(null);
            setSearchState(value.trim().length < 2 ? 'idle' : 'loading');
        }
        setQuery(value);
    };

    // Digits only, so playtime is always a whole number
    const handlePlaytimeChange = (e) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) setPlaytime(value);
    };

    const stepPlaytime = (amount) => {
        setPlaytime((prev) => String(Math.min(99999, Math.max(0, Number(prev) + amount))));
    };

    const resetForm = () => {
        setQuery('');
        setGame(null);
        setSearchState('idle');
        setStatus('Playing');
        setRating(0);
        setPlaytime('');
    };

    // Don't let the modal close while a save is running
    const handleClose = () => {
        if (!saving) closeModal();
    };

    // Add Game and Character to Backend
    const handleSubmitGame = async () => {
        if (!game || saving) return;
        setSaving(true);
        let gameSaved = false;

        try {
            // 1) Save Game to Game Collection
            // Game Data
            const gameData = {
                name: game.title,
                developer: game.developer,
                genre: game.genre.join(', ') || 'Unknown',
                platform: game.platform.join(', ') || 'Unknown',
                synopsis: game.synopsis || 'No synopsis available.',
                user_id: userId,
                rating,
                status,
                playtime: Number(playtime), // empty becomes 0
            }
            const gameRequest = await axios.post(`${BASE_URL_DEV}/games`, gameData);
            gameSaved = true;

            // 2) Save Characters to Backend
            // Character Data
            const characterData = {
                characters: game.characters.map((c) => ({
                    name: c.name,
                    voice_actor: c.voice_actor,
                    personality: c.personality || "Unknown",
                    description: c.description || "Unknown",
                })),
                game_id: gameRequest.data.data,
                rating: 0,
                romance_rating: 0,
                plot_rating: 0,
                status: "Locked",
            }
            await axios.post(`${BASE_URL_DEV}/characters`, characterData);
            setMessage("Game and Characters added to collection successfully.");
        } catch (error) {
            console.error(error);
            setMessage(gameSaved
                ? "Game added, but its characters could not be saved."
                : "Failed to add game to collection. Please try again.");
        } finally {
            setSaving(false);
            handleOpenToast();

            // 3) Refresh and close only after the requests have finished
            if (gameSaved) {
                onGameAdded?.();
                closeModal();
            }
        }
    };

    return (
        <Container>
            <Modal
                show={showModal}
                onHide={handleClose}
                onExited={resetForm}
                centered
                dialogClassName='agm-dialog'
                contentClassName='agm-content'
                backdropClassName='agm-backdrop'
            >
                <Blossoms />

                <Modal.Header closeButton>
                    <Modal.Title>Add Game to Library</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <div className='agm-search'>
                        <Search />
                        <input value={query} onChange={handleQueryChange} disabled={saving} aria-label='Game title' placeholder='Type a game title' />
                        {searchState === 'loading' && <Spinner animation='border' size='sm' />}
                    </div>

                    {searchState === 'empty' && <p className='small'>No game found. Try another title.</p>}
                    {searchState === 'error' && <p className='small text-danger'>Search failed. Change the title to try again.</p>}

                    {game && (
                        <div className='agm-card'>
                            {game.coverUrl ? (
                                <img className='agm-cover' src={game.coverUrl} alt={`${game.title} cover`} />
                            ) : (
                                <div className='agm-cover agm-cover-empty'>{game.title}</div>
                            )}

                            <div className='agm-info'>
                                <h5>{game.title}</h5>
                                <p className='agm-jp'>{game.japaneseTitle}</p>

                                <div className='agm-row'><People /><strong>Developer:</strong> {game.developer}</div>
                                <div className='agm-row'><Calendar /><strong>Release Year:</strong> {game.releaseYear}</div>
                                <div className='agm-row'>
                                    <Display /><strong>Platforms:</strong>
                                    {game.platform.map((p) => <span key={p} className='agm-tag'>{p}</span>)}
                                </div>

                                {game.routes.length > 0 && (
                                    <>
                                        <div className='agm-routes-label'>Detected Character Routes ({game.routes.length}):</div>
                                        <div className='agm-routes'>
                                            {game.routes.map((r, i) => <span key={i} className='agm-chip'>{r}</span>)}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    <div className='agm-field'>
                        <span className='agm-label'>Your Play Status:</span>
                        {STATUSES.map((s) => (
                            <button key={s} type='button' aria-pressed={status === s}
                                className={`agm-status ${status === s ? 'active' : ''}`}
                                onClick={() => setStatus(s)}>
                                {s}
                            </button>
                        ))}
                    </div>

                    <div className='agm-field'>
                        <span className='agm-label'>Initial Rating:</span>
                        <div className='agm-stars'>
                            {[1, 2, 3, 4, 5].map((n) => (
                                <button key={n} type='button' aria-label={`Rate ${n} of 5`}
                                    className={n <= rating ? 'filled' : ''}
                                    onClick={() => setRating(n === rating ? 0 : n)}>
                                    {n <= rating ? <StarFill size={20} /> : <Star size={20} />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className='agm-field'>
                        <label className='agm-label mb-0' htmlFor='agm-playtime'>Playtime Hours:</label>
                        <div className='agm-stepper'>
                            <button type='button' aria-label='Decrease playtime' disabled={saving} onClick={() => stepPlaytime(-1)}>
                                <DashLg />
                            </button>
                            <span className='agm-stepper-value'>
                                <input
                                    id='agm-playtime'
                                    type='text'
                                    inputMode='numeric'
                                    maxLength={5}
                                    placeholder='0'
                                    value={playtime}
                                    disabled={saving}
                                    onChange={handlePlaytimeChange}
                                    style={{ width: `${playtime.length || 1}ch` }}
                                />
                                hrs
                            </span>
                            <button type='button' aria-label='Increase playtime' disabled={saving} onClick={() => stepPlaytime(1)}>
                                <PlusLg />
                            </button>
                        </div>
                    </div>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant='light' className='agm-cancel' onClick={handleClose} disabled={saving}>Cancel</Button>
                    <Button className='agm-save' onClick={handleSubmitGame} disabled={!game || saving}>
                        {saving ? <Spinner animation='border' size='sm' /> : <Stars />} {saving ? 'Saving...' : 'Save to Library'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <Notification message={message} closeToast={handleCloseToast} showToast={showToast} />
        </Container>
    );
}