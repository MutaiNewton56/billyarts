// Manage the portfolio on the home page: add, rename, reorder, hide, delete.
import { useCallback, useEffect, useState } from 'react';
import { studio } from '../../api/index.js';
import { useStudio } from './StudioLayout.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { shrinkImage } from '../../utils/images.js';
import { focus } from '../../config/image-focus.js';

export default function GalleryManager() {
  const { toast } = useStudio();
  const [works, setWorks] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({ title: '', category: 'art', medium: '' });
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(() => studio.works().then(setWorks), []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  async function add(e) {
    e.preventDefault();
    if (!file) return toast('Choose a photo first');
    if (!form.title.trim()) return toast('Give it a title');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('image', await shrinkImage(file, 1800));
      fd.append('title', form.title.trim());
      fd.append('category', form.category);
      fd.append('medium', form.medium.trim());
      await studio.addWork(fd);
      toast('Added to your gallery');
      setFile(null);
      setPreview(null);
      setForm({ title: '', category: 'art', medium: '' });
      load();
    } catch (err) {
      toast(err.message || 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  async function update(w, patch) {
    await studio.updateWork(w.id, patch);
    setWorks((list) => list.map((x) => (x.id === w.id ? { ...x, ...patch } : x)));
    toast('published' in patch ? (patch.published ? 'Showing on website' : 'Hidden from website') : 'Saved');
  }

  async function move(i, dir) {
    const list = [...works];
    [list[i], list[i + dir]] = [list[i + dir], list[i]];
    setWorks(list);
    await studio.reorderWorks(list.map((w) => w.id));
  }

  async function remove(w) {
    if (confirm !== w.id) {
      setConfirm(w.id);
      return setTimeout(() => setConfirm(null), 2500);
    }
    await studio.deleteWork(w.id);
    toast('Deleted');
    load();
  }

  return (
    <>
      <div className="studio-top"><div><h1>Gallery</h1><p>What visitors see on the home page. Add new pieces straight from your phone.</p></div></div>
      <form className="card pad add-work" onSubmit={add}>
        <label className="pick">
          <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files[0]; if (f) { setFile(f); setPreview(URL.createObjectURL(f)); } }} />
          {preview ? <img src={preview} alt="" /> : <span>Tap to choose<br />a photo</span>}
        </label>
        <div className="stack">
          <div><label className="app-label" htmlFor="w-title">Title</label><input className="app-input" id="w-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Grace, in Charcoal" /></div>
          <div className="row">
            <div><label className="app-label" htmlFor="w-cat">Type</label>
              <select className="app-select" id="w-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="art">Drawing / artwork</option><option value="photo">Photograph</option>
              </select>
            </div>
            <div><label className="app-label" htmlFor="w-med">Medium</label><input className="app-input" id="w-med" value={form.medium} onChange={(e) => setForm({ ...form, medium: e.target.value })} placeholder="e.g. Graphite on paper" /></div>
          </div>
          <button className="btn btn--brass" type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Add to gallery'}</button>
        </div>
      </form>

      {!works ? <Spinner /> : (
        <div className="works-grid">
          {works.map((w, i) => (
            <div key={w.id} className={`wcard ${w.published ? '' : 'hidden-work'}`}>
              <div className="img"><img src={w.thumb_url} alt="" loading="lazy" style={focus(w.thumb_url)} /></div>
              <div className="body">
                <input className="app-input" defaultValue={w.title} aria-label="Title" onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== w.title && update(w, { title: e.target.value.trim() })} />
                <input className="app-input" defaultValue={w.medium || ''} placeholder="Medium" aria-label="Medium" onBlur={(e) => e.target.value.trim() !== (w.medium || '') && update(w, { medium: e.target.value.trim() })} />
                <select className="app-select" style={{ padding: '.55rem .7rem', fontSize: '.88rem' }} value={w.category} onChange={(e) => update(w, { category: e.target.value })} aria-label="Type">
                  <option value="art">Drawing</option><option value="photo">Photograph</option>
                </select>
                <div className="acts">
                  <button disabled={i === 0} aria-label="Move earlier" onClick={() => move(i, -1)}>↑</button>
                  <button disabled={i === works.length - 1} aria-label="Move later" onClick={() => move(i, 1)}>↓</button>
                  <button onClick={() => update(w, { published: !w.published })}>{w.published ? 'Hide' : 'Show'}</button>
                  <button className="del" onClick={() => remove(w)}>{confirm === w.id ? 'Sure?' : 'Delete'}</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
