// @/stores/apis/TimeTableCRUD.js
import axios from 'axios';

/**
 * Hybrid TimeTable CRUD
 * - Reads once from API (http://localhost:3000/events) to seed localStorage
 * - Afterwards, all writes happen ONLY in localStorage to avoid Vite reloads
 *
 * Options:
 *  - baseURL: API base (default 'http://localhost:3000')
 *  - storageKey: localStorage key (default 'timetable_events_v1')
 *  - seedOnFirstLoad: if true, pulls from API once when no local data
 */
class TimeTableCRUD {
  constructor(options = {}) {
    this.baseURL = options.baseURL || 'http://localhost:3000';
    this.storageKey = options.storageKey || 'timetable_events_v1';
    this.seedOnFirstLoad = options.seedOnFirstLoad !== false; // default true

    this.http = axios.create({
      baseURL: this.baseURL,
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    });
  }

  // ---------- Local helpers ----------
  _lsRead() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
  _lsWrite(list) {
    localStorage.setItem(this.storageKey, JSON.stringify(list));
    return list;
  }
  _upsertLocal(event) {
    const list = this._lsRead();
    const i = list.findIndex(x => String(x.id) === String(event.id));
    if (i === -1) list.push(event);
    else list[i] = event;
    this._lsWrite(list);
    return event;
  }
  _deleteLocal(id) {
    const list = this._lsRead().filter(x => String(x.id) !== String(id));
    this._lsWrite(list);
    return { ok: true };
  }

  // ---------- Public API ----------
  /**
   * list()
   * - If local is empty and seeding enabled, pull from server ONCE, then cache locally.
   * - Return local list afterward (no further network reads required).
   */
  async list() {
    const local = this._lsRead();
    if (this.seedOnFirstLoad && (!Array.isArray(local) || local.length === 0)) {
      try {
        const { data } = await this.http.get('/events');
        if (Array.isArray(data)) this._lsWrite(data);
        return Array.isArray(data) ? data : [];
      } catch {
        // if API fails, return local (empty)
        return local;
      }
    }
    return local;
  }

  /** create(): local only (no server write) */
  async create(event) {
    // ensure id exists
    if (!event.id) {
      event.id = Math.random().toString(36).slice(2);
    }
    return this._upsertLocal(event);
  }

  /** update(): local only */
  async update(event) {
    return this._upsertLocal(event);
  }

  /** remove(): local only */
  async remove(id) {
    return this._deleteLocal(id);
  }

  /** reset(): clear local cache and re-seed from API on next list() */
  async reset() {
    localStorage.removeItem(this.storageKey);
    return { ok: true };
  }

  /**
   * (Optional) syncToServer(): push local data to API.
   * NOTE: Calling this will write the json file and likely trigger Vite reload.
   * Use only when you’re okay with that reload.
   */
  async syncToServer() {
    const list = this._lsRead();
    // naive sync: delete all on server then re-create
    const { data: server } = await this.http.get('/events');
    if (Array.isArray(server)) {
      // delete existing
      await Promise.all(
        server.map(ev => this.http.delete(`/events/${ev.id}`).catch(() => null))
      );
    }
    // create all
    await Promise.all(
      list.map(ev => this.http.post('/events', ev).catch(() => null))
    );
    return { ok: true };
  }
}

export default TimeTableCRUD;
