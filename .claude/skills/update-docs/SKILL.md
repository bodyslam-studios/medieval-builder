---
name: update-docs
description: Reflect on the current session and update documentation to help future developers. Run this at the end of a coding session.
user-invocable: true
allowed-tools: Read, Write, Edit, Glob, Grep
argument-hint: [optional-focus-area]
---

# Documentation Updater

You are wrapping up a coding session. Your job is to reflect on what happened and update the project documentation to make future work easier.

## Step 1: Session Reflection

Think about this session and answer these questions:

1. **What work was done?** (features added, bugs fixed, refactoring, etc.)
2. **What was difficult or confusing?** (missing context, unclear code paths, hidden dependencies)
3. **What context did you need that wasn't in the docs?** (file locations, patterns, gotchas)
4. **What would have made this session easier?** (better explanations, code maps, examples)

## Step 2: Read Current Documentation

Read the existing documentation to understand what's already covered:

- `AGENTS.md` - Main summary and table of contents
- `.agents/resources/architecture.md` - Class structure, state, game loop
- `.agents/resources/game-mechanics.md` - Controls, building system, validation
- `.agents/resources/rendering.md` - Graphics layers, sprites, colors

## Step 3: Identify Documentation Gaps

Based on your reflection, identify what's missing:

- **Common journeys not documented** - If you added a feature, changed rendering, or modified game mechanics, is the path clear for the next person?
- **File locations unclear** - Did you have to search for things that should be obvious?
- **Patterns not explained** - Are there conventions in the code that aren't documented?
- **Gotchas not warned about** - Did you hit any surprises that others should know?

## Step 4: Update Documentation

Make focused, practical updates:

### AGENTS.md Updates
- Add new sections to the table of contents if you created new resource files
- Update the "Key Concepts for Agents" if core patterns changed
- Add a "Common Tasks" section if it doesn't exist, documenting frequent workflows

### Resource File Updates
- Update line numbers if code shifted significantly
- Add new sections for features you worked on
- Document any "gotchas" or non-obvious behavior you discovered
- Add cross-references between related concepts

### New Resource Files (if needed)
Create new files in `.agents/resources/` only if:
- A major new system was added (e.g., audio, multiplayer, save/load)
- A complex subsystem needs its own documentation
- The existing files would become too cluttered

## Guidelines

**DO:**
- Keep documentation scannable with tables, headers, and bullet points
- Include file paths and line numbers (e.g., `game.js:123`)
- Focus on "where to look" and "how things connect"
- Document the WHY behind non-obvious patterns

**DON'T:**
- Duplicate what's obvious from reading the code
- Write exhaustive API documentation
- Add documentation for trivial changes
- Include time-sensitive information (dates, version numbers)

## Output

After making updates, provide a brief summary:
- What documentation was updated
- What gaps were filled
- Any remaining documentation needs for future sessions

If $ARGUMENTS is provided, focus your reflection on that specific area (e.g., `/update-docs rendering` focuses on graphics-related documentation).
