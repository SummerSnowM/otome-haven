import { useEffect, useState } from "react";
import { Button, Card, Col, Collapse, Container, Form, InputGroup, ListGroup, Modal, Row } from "react-bootstrap";
import {
    CheckCircleFill, CheckLg, ChevronDown, ChevronUp, Circle,
    Feather, Pencil, PlusLg, Trash, VectorPen,
} from "react-bootstrap-icons";
// import axios from "axios";   // TODO: uncomment when you add the APIs
import "../../css/Tracker.css";

// Shape of one option inside a choice
const opt = (id, text, selected = false) => ({ id, text, selected });

// Temporary ids. Replace with the ids your server returns.
const tempId = () => Date.now() + Math.random();

// A draft run lives only on screen. It is saved when its first chapter is added.
const draftRun = (number) => ({ id: tempId(), number, status: "active", chapters: [], isDraft: true });

// A character with no routes starts on a draft Run 1
const withDraft = (list) => (list.length ? list : [draftRun(1)]);

function IconButton({ label, children, ...props }) {
    return (
        <Button variant="link" className="btn-icon p-1" aria-label={label} title={label} {...props}>
            {children}
        </Button>
    );
}

export default function RouteDescription({ character }) {
    const [runs, setRuns] = useState([]);
    const [runId, setRunId] = useState(null);
    const [collapsed, setCollapsed] = useState({});
    const [form, setForm] = useState(null);        // add/edit modal

    const run = runs.find((r) => r.id === runId);
    const chapters = run?.chapters ?? [];
    const locked = run?.status === "completed";   // completed runs are view-only
    const hasDraft = runs.some((r) => r.isDraft);

    useEffect(() => {
        const showRuns = (data) => {
            const list = withDraft(data);
            setRuns(list);
            setRunId(list.at(-1).id);
        };
        // TODO 1: FETCH runs, chapters and choices. Replace showRuns([]) below with:
        // axios.get(`/api/characters/${character.id}/runs`).then(({ data }) => showRuns(data));
        showRuns([]);
    }, [character?.id]);

    const updateRun = (change) =>
        setRuns((prev) => prev.map((r) => (r.id === runId ? { ...r, ...change(r) } : r)));

    const updateChapter = (chapterId, change) =>
        updateRun((r) => ({
            chapters: r.chapters.map((c) => (c.id === chapterId ? { ...c, ...change(c) } : c)),
        }));

    // ---------- Runs ----------
    const addRun = () => {
        // No API here: the run is saved with its first chapter (TODO 8)
        const newRun = draftRun(Math.max(0, ...runs.map((r) => r.number)) + 1);
        setRuns((prev) => [...prev, newRun]);
        setRunId(newRun.id);
    };

    const completeRun = async () => {
        // TODO 3: UPDATE run status to completed
        updateRun(() => ({ status: "completed" }));
    };

    const deleteRun = async () => {
        if (!run.isDraft) {
            // TODO 4: DELETE this run (drafts were never saved, so no call for them)
            // await axios.delete(`/api/runs/${runId}`);
        }
        const list = withDraft(runs.filter((r) => r.id !== runId));
        setRuns(list);
        setRunId(list.at(-1).id);
    };

    // ---------- Delete chapter / choice ----------
    const deleteChapter = async (chapterId) => {
        // TODO 5: DELETE a chapter and its choices
        // await axios.delete(`/api/chapters/${chapterId}`);
        updateRun((r) => ({ chapters: r.chapters.filter((c) => c.id !== chapterId) }));
    };

    const deleteChoice = async (chapterId, choiceId) => {
        // TODO 6: DELETE a choice row
        // await axios.delete(`/api/choices/${choiceId}`);
        updateChapter(chapterId, (c) => ({ choices: c.choices.filter((ch) => ch.id !== choiceId) }));
    };

    const selectOption = async (chapterId, choiceId, optionId) => {
        // TODO 7: UPDATE which option was picked
        // await axios.put(`/api/choices/${choiceId}`, { selectedOptionId: optionId });
        updateChapter(chapterId, (c) => ({
            choices: c.choices.map((ch) =>
                ch.id === choiceId
                    ? { ...ch, options: ch.options.map((o) => ({ ...o, selected: o.id === optionId })) }
                    : ch
            ),
        }));
    };

    // ---------- Add / edit modal ----------
    const openForm = (mode, chapter, choice) => {
        const options = choice ? choice.options : [opt(tempId(), ""), opt(tempId(), "")];
        setForm({
            mode,
            chapterId: chapter?.id,
            choiceId: choice?.id,
            title: chapter?.title ?? "",
            options,
            selectedId: (options.find((o) => o.selected) ?? options[0]).id,
        });
    };

    const needsTitle = form?.mode === "addChapter" || form?.mode === "editChapter";
    const needsOptions = form && form.mode !== "editChapter";
    const canSave =
        form &&
        (!needsTitle || form.title.trim()) &&
        (!needsOptions || form.options.find((o) => o.id === form.selectedId)?.text.trim());

    const saveForm = async (e) => {
        e.preventDefault();
        if (!canSave) return;

        const { mode, chapterId, choiceId, selectedId } = form;
        const title = form.title.trim();
        const options = form.options
            .filter((o) => o.text.trim())
            .map((o) => opt(o.id, o.text.trim(), o.id === selectedId));

        if (mode === "addChapter") {
            // TODO 8: CREATE a chapter with its first set of choices.
            // If run.isDraft, this is also the call that creates the run.
            // const { data } = await axios.post(`/api/characters/${character.id}/chapters`, {
            //     runId: run.isDraft ? null : runId, runNumber: run.number, title, options,
            // });
            const savedRunId = runId;   // TODO 8: use the run id your server returns
            const chapter = { id: tempId(), title, choices: [{ id: tempId(), options }] };
            updateRun((r) => ({ id: savedRunId, isDraft: false, chapters: [...r.chapters, chapter] }));
            setRunId(savedRunId);
        } else if (mode === "editChapter") {
            // TODO 9: UPDATE chapter title
            // await axios.put(`/api/chapters/${chapterId}`, { title });
            updateChapter(chapterId, () => ({ title }));
        } else if (mode === "addChoice") {
            // TODO 10: CREATE a choice in an existing chapter
            // await axios.post(`/api/chapters/${chapterId}/choices`, { options });
            updateChapter(chapterId, (c) => ({ choices: [...c.choices, { id: tempId(), options }] }));
        } else {
            // TODO 11: UPDATE a choice row
            // await axios.put(`/api/choices/${choiceId}`, { options });
            updateChapter(chapterId, (c) => ({
                choices: c.choices.map((ch) => (ch.id === choiceId ? { ...ch, options } : ch)),
            }));
        }
        setForm(null);
    };

    const setOptionText = (id, text) =>
        setForm((f) => ({ ...f, options: f.options.map((o) => (o.id === id ? { ...o, text } : o)) }));

    const formTitles = {
        addChapter: "Add chapter", editChapter: "Edit chapter",
        addChoice: "Add choice", editChoice: "Edit choice",
    };

    return (
        // Drop the "tracker" class if a parent already has it (it sets min-height: 100vh)
        <Container className="tracker py-4">
            <Card className="tracker-card shadow-sm">
                <Card.Body className="p-3 p-md-4">
                    {/* Header */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 border-bottom">
                        <h2 className="tracker-title fs-4 mb-0 d-flex align-items-center gap-2">
                            <Feather /> Chapters &amp; Choices Timeline
                        </h2>
                        <Button variant="tracker" onClick={completeRun} disabled={!run || locked || run.isDraft}>
                            {locked ? "Route Completed" : "Mark Route Completed"} <CheckLg />
                        </Button>
                    </div>

                    {/* Playthroughs */}
                    <div className="d-flex flex-wrap align-items-center gap-2 py-3 mb-3 border-bottom">
                        <span className="fw-semibold">Playthroughs:</span>
                        {runs.map((r) => (
                            <Button key={r.id} size="sm" aria-pressed={r.id === runId}
                                variant={r.id === runId ? "tracker" : "tracker-filter"}
                                onClick={() => setRunId(r.id)}>
                                Run {r.number} • {r.status === "completed" ? <>Completed <CheckLg /></> : "Active"}
                            </Button>
                        ))}
                        {run && !hasDraft && (
                            <Button size="sm" variant="tracker-filter" className="border-dashed" onClick={addRun}>
                                <PlusLg /> New Run
                            </Button>
                        )}
                        {run && !locked && !(run.isDraft && runs.length === 1) && (
                            <IconButton label={`Delete Run ${run.number}`} onClick={deleteRun}>
                                <Trash />
                            </IconButton>
                        )}
                    </div>

                    {/* Empty state */}
                    {run && chapters.length === 0 && (
                        <Card className="route-ending route-chapter border-dashed text-center py-5 px-3">
                            <Card.Body>
                                <VectorPen size={44} className="tracker-muted mb-3" />
                                <h3 className="tracker-title fs-4">
                                    No chapters logged in Run {run.number} yet
                                </h3>
                                <p className="tracker-muted">
                                    {locked
                                        ? "This run was completed without any chapters."
                                        : "Start tracking your choices from the beginning of this playthrough."}
                                </p>
                                {!locked && (
                                    <Button variant="tracker" onClick={() => openForm("addChapter")}>
                                        <PlusLg /> Add Chapter
                                    </Button>
                                )}
                            </Card.Body>
                        </Card>
                    )}

                    {/* Timeline */}
                    {chapters.map((chapter, index) => {
                        const open = !collapsed[chapter.id];
                        const heading = `Chapter ${index + 1}: ${chapter.title}`;
                        return (
                            <div key={chapter.id} className="route-timeline-item mb-3">
                                <Card className="route-ending route-chapter">
                                    <Card.Body className="p-3">
                                        <div className="d-flex align-items-center gap-2">
                                            <h3 className="fs-6 fw-bold mb-0 me-auto">{heading}</h3>
                                            {!locked && (
                                                <>
                                                    <IconButton label="Edit chapter" onClick={() => openForm("editChapter", chapter)}>
                                                        <Pencil />
                                                    </IconButton>
                                                    <IconButton label="Delete chapter" onClick={() => deleteChapter(chapter.id)}>
                                                        <Trash />
                                                    </IconButton>
                                                </>
                                            )}
                                            <IconButton label={open ? "Collapse chapter" : "Expand chapter"} aria-expanded={open}
                                                onClick={() => setCollapsed((c) => ({ ...c, [chapter.id]: open }))}>
                                                {open ? <ChevronUp /> : <ChevronDown />}
                                            </IconButton>
                                        </div>

                                        <Collapse in={open}>
                                            <div>
                                                {chapter.choices.map((choice) => (
                                                    <div key={choice.id} className="d-flex align-items-center gap-2 mt-2">
                                                        <Row xs={1} sm={2} className="g-2 flex-grow-1">
                                                            {choice.options.map((o) => (
                                                                <Col key={o.id}>
                                                                    <ListGroup>
                                                                        <ListGroup.Item action={!locked} type={locked ? undefined : "button"}
                                                                            aria-pressed={locked ? undefined : o.selected}
                                                                            onClick={locked ? undefined : () => selectOption(chapter.id, choice.id, o.id)}
                                                                            className={`route-choice d-flex justify-content-between align-items-center gap-2 ${o.selected ? "route-choice--selected" : ""}`}>
                                                                            <span>{o.text}</span>
                                                                            {o.selected
                                                                                ? <CheckCircleFill className="route-choice__icon flex-shrink-0" />
                                                                                : <Circle className="tracker-muted flex-shrink-0" />}
                                                                        </ListGroup.Item>
                                                                    </ListGroup>
                                                                </Col>
                                                            ))}
                                                        </Row>
                                                        {!locked && (
                                                            <>
                                                                <IconButton label="Edit choice" onClick={() => openForm("editChoice", chapter, choice)}>
                                                                    <Pencil />
                                                                </IconButton>
                                                                <IconButton label="Delete choice" onClick={() => deleteChoice(chapter.id, choice.id)}>
                                                                    <Trash />
                                                                </IconButton>
                                                            </>
                                                        )}
                                                    </div>
                                                ))}
                                                {/* Shown on the latest chapter only, as in the mockup */}
                                                {!locked && index === chapters.length - 1 && (
                                                    <Button size="sm" variant="tracker-filter" className="border-dashed mt-2"
                                                        onClick={() => openForm("addChoice", { id: chapter.id })}>
                                                        <PlusLg /> Add Choice
                                                    </Button>
                                                )}
                                            </div>
                                        </Collapse>
                                    </Card.Body>
                                </Card>
                            </div>
                        );
                    })}

                    {!locked && chapters.length > 0 && (
                        <Button variant="tracker-filter" className="border-dashed w-100 py-2"
                            onClick={() => openForm("addChapter")}>
                            <PlusLg /> Add Chapter
                        </Button>
                    )}
                </Card.Body>
            </Card>

            {/* Add / edit. Modals render outside the Container, so they need "tracker" for the colours */}
            <Modal className="tracker" show={!!form} onHide={() => setForm(null)} centered>
                {form && (
                    <Form onSubmit={saveForm}>
                        <Modal.Header closeButton>
                            <Modal.Title className="fs-5">{formTitles[form.mode]}</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            {needsTitle && (
                                <Form.Group className="mb-3" controlId="chapterTitle">
                                    <Form.Label>Chapter title</Form.Label>
                                    <Form.Control autoFocus value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })} />
                                </Form.Group>
                            )}
                            {needsOptions && (
                                <>
                                    <Form.Label>Options (mark the one you picked)</Form.Label>
                                    {form.options.map((o, i) => (
                                        <InputGroup key={o.id} className="mb-2">
                                            <InputGroup.Radio name="picked" aria-label={`Picked option ${i + 1}`}
                                                checked={form.selectedId === o.id}
                                                onChange={() => setForm({ ...form, selectedId: o.id })} />
                                            <Form.Control placeholder={`Option ${i + 1}`} aria-label={`Option ${i + 1}`}
                                                value={o.text} onChange={(e) => setOptionText(o.id, e.target.value)} />
                                        </InputGroup>
                                    ))}
                                    <Button size="sm" variant="tracker-filter" className="border-dashed"
                                        onClick={() => setForm({ ...form, options: [...form.options, opt(tempId(), "")] })}>
                                        <PlusLg /> Add option
                                    </Button>
                                </>
                            )}
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="tracker-filter" onClick={() => setForm(null)}>Cancel</Button>
                            <Button variant="tracker" type="submit" disabled={!canSave}>Save</Button>
                        </Modal.Footer>
                    </Form>
                )}
            </Modal>

        </Container>
    );
}