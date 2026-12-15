# Puzo World Games — Online Play and Player Account Architecture

Status: implementation blueprint for the development branch. This document does not claim that online multiplayer is live.

## Player identity and saved progress

- Primary entry: Continue with Google.
- Secondary entry: email address + password.
- Use one authenticated player identity for all four games.
- Store achievements, XP, rank, best records, completed picture ownership, daily challenge claims, tournament results and player profile under the authenticated user ID.
- Completed pictures are permanent collection records. A later image refresh must not replace the player's historical completion record; retain the picture ID, title, asset/version reference and completion timestamp.
- A player's progress must load on a second device after sign-in.
- Never store passwords in game tables. Delegate credential handling to the authentication provider.
- Enable row-level security on all player-owned tables. A player can read/update only their own profile, records and collection. Public leaderboards expose only an intentional public display name and ranking fields.

## Four competitive formats

### Falling Block
1. Duel: two players receive the same sequence and compete for score/survival.
2. Survival room: 4–6 players compete until one remains or the timer ends.
3. Team clear: 2-versus-2; teams earn points for cleared lines and coordinated play.
4. Score sprint: all entrants play the same timed challenge; highest verified score wins.

Fairness: server issues a shared challenge seed/sequence, records match start/end, validates score and line totals, and separates ranked matches from practice.

### Sliding Puzzle
1. Same-board race: every entrant receives the same image, scramble and board size.
2. Daily global board: one shared daily puzzle, ranked by valid completion time and then move count.
3. Team relay: players take turns completing sections or moves on a shared board.

Fairness: the server publishes a puzzle ID, image version, scramble seed, move limit and start window. Compare only equivalent board configurations.

### Word Search
1. Word sprint: same grid and word list; first to find all words wins.
2. Team discovery: players share a board and contribute found words.
3. Timed league: score valid words, with bonus points for optional bonus words.

Fairness: all participants receive identical grid seed, word list and time limit. Server validates found-word identifiers and prevents duplicate scoring.

### Jigsaw
1. Picture race: same image, same cut pattern and piece count; fastest valid assembly wins.
2. Cooperative table: 2–8 players place pieces on one shared board.
3. Team versus team: two groups assemble identical copies; first valid completion wins.
4. Community mega-picture: a large shared image is completed through many verified piece placements.

Fairness: each piece has a stable piece ID and target slot. Server validates placement ownership, slot occupancy and completion. Cooperative rooms support turn ownership or simultaneous placement with conflict resolution.

## Competition and reward rules

- Keep practice, casual rooms and ranked competition separate.
- Never mix players with different puzzle seeds, piece counts, difficulty or time rules in one leaderboard.
- A disconnect should allow a short reconnect window; preserve server match state.
- Weekly tournaments use a published weekly challenge and reset ranking at a clearly stated UTC boundary.
- Preserve past tournament placements, badges and season history in the player's Hall of Achievement.
- Daily challenges remain individual and can be completed without entering multiplayer.
- Reward skill and participation fairly; do not sell competitive advantages.
- Use cosmetic rewards (themes, frames, profile titles, celebration effects) rather than pay-to-win upgrades.
- Include report/block and room privacy controls before public chat is introduced. Initial multiplayer can use quick emotes and preset messages instead of open chat.

## Suggested server data model

- profiles: user_id, display_name, avatar, created_at, privacy settings.
- player_stats: user_id, game_key, wins, attempts, XP, current_rank, best_score, best_time, updated_at.
- achievements: achievement_id, title, game_key, tier, rule_version.
- player_achievements: user_id, achievement_id, earned_at, progress_snapshot.
- picture_catalog: picture_id, title, category, asset_url, asset_version, availability.
- player_picture_collection: user_id, picture_id, completed_at, completion_game, difficulty, asset_version.
- daily_challenges: challenge_date, game_key, challenge_id, rules, reward_points.
- daily_challenge_progress: user_id, challenge_id, progress, completed_at, claimed_at.
- tournaments: tournament_id, game_key, start_at, end_at, rules, challenge_seed, status.
- tournament_entries: tournament_id, user_id, score, completion_time, placement, verified_at.
- match_rooms: room_id, game_key, mode, host_user_id, rules, seed, status, created_at.
- match_players: room_id, user_id, team, joined_at, result, reconnect_until.
- match_events: room_id, event_id, user_id, event_type, payload, created_at.

## Implementation order

1. Dedicated Puzo backend and Google OAuth configuration.
2. Email/password fallback and account session restoration.
3. Secure profile, stats, achievements and picture-collection tables with RLS.
4. Migrate existing local progress to the signed-in account without overwriting newer cloud records.
5. Shared player profile and Hall of Achievement backed by the account.
6. Server-issued daily challenges and weekly leaderboard records.
7. Private multiplayer rooms and authoritative match event validation.
8. Public matchmaking, team play, moderation and seasonal history.

## Setup dependency

The repository currently contains a static GitHub Pages game and localStorage-based reward state. A separate Puzo backend is required; the user's existing Area Connect and Genie Supabase projects are separate products and must not be reused for Puzo player data. Google OAuth also requires a Google Cloud OAuth web client ID/secret and approved redirect URLs. Do not present sign-in as working until those credentials are configured and an end-to-end login test succeeds.
