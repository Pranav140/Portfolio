/**
 * types.js — shared scenario type definitions (JSDoc).
 *
 * @typedef {"http"|"db"|"cache"|"ai"|"infra"|"error"} EventType
 *
 * @typedef {Object} ScenarioEvent
 * @property {string}    service    - which architectural node this touches (matches skill/arch node id)
 * @property {EventType} type
 * @property {string}    method     - HTTP method or operation ("GET","POST","SELECT","SET",…)
 * @property {string}    route      - path, query, or key
 * @property {number}    status     - HTTP status or 0 for non-HTTP
 * @property {number}    latency    - ms
 * @property {string}    label      - human-readable one-liner shown in the log
 * @property {number}    delay      - ms after previous event before emitting this one
 *
 * @typedef {Object} Scenario
 * @property {string}          projectId
 * @property {string}          name
 * @property {ScenarioEvent[]} events
 */

module.exports = {}; // just for require() compatibility
