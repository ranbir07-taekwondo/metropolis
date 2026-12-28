# METROPOLIS — City Simulator (Milestone 01)

This is the first playable foundation, not the completed game. It is deliberately modular.

## Run it
The browser blocks JavaScript modules when opening `index.html` directly from local storage. Serve this folder from a static web host (for example GitHub Pages) or a local HTTP server, then open the URL in Chrome on Android. The Three.js module is loaded from jsDelivr, so internet access is required.

## Controls
- Drag: pan camera
- Pinch: zoom
- Two-finger twist: rotate
- Tap a tool, then tap a plot: build
- Speed controls: pause, 1×, 2×, 4×

## Current systems
- Semi-realistic procedural 3D scene, terrain, water edge, roads, buildings, parks and trees
- Mobile camera controls
- Building placement and construction costs
- Basic population, jobs, utility coverage, happiness, tax/upkeep loop
- Citizen inbox with condition-triggered feedback
- Basic synthesized placement audio and moving sun/day cycle
- Modular source files

## Not implemented yet
Full citizen agents, pathfinding, traffic simulation, proper utility networks, zoning/demand, save/load, weather, advanced spatial audio, production-grade assets and performance profiling. These are later milestones.

## Architecture
`main.js` wires modules together. `world.js` owns scene objects. `simulation.js` owns economic/population state. `graphics.js` creates renderer/lights/camera. `controls.js` owns touch camera gestures. `audio.js` owns sound effects. `config.js` centralizes tuning and costs.
