# /public/demos — real demo footage

Drop real screen recordings here, then update `/src/content/projects.ts`.

## File naming convention

| Project  | Video file            | Poster image              | Caption file         |
|----------|-----------------------|---------------------------|----------------------|
| RepoLens | `repolens.webm`       | `repolens-poster.jpg`     | `repolens.vtt`       |
| UMS      | `ums.webm`            | `ums-poster.jpg`          | `ums.vtt`            |

Prefer `.webm` (VP9) for size/quality. Include `.mp4` as fallback.

## Enabling a video

In `src/content/projects.ts`, uncomment and fill in:

```ts
videoSrc:  "/demos/repolens.webm",
posterSrc: "/demos/repolens-poster.jpg",
```

The DemoViewer will automatically use the video over the synthesized session.

## Caption format (WebVTT)

```vtt
WEBVTT

00:00:00.000 --> 00:00:03.000
Cloning repository and scanning files...

00:00:03.000 --> 00:00:07.000
Building dependency graph with 1,243 nodes...
```

## Sandbox / live demo

Set `sandboxUrl` in `projects.ts` to show a third tab with an embedded iframe.
The URL must allow embedding (no `X-Frame-Options: DENY`).
