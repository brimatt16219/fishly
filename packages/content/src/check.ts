/**
 * Run by `pnpm build`, and so by `pnpm check` and the automatic checks on
 * every pull request. Stops the build if the game data breaks a rule, and
 * says which entry and why.
 */
import { CONTENT, validate } from './secret.ts';

const problems = validate(CONTENT);
if (problems.length > 0) {
  const count = problems.length === 1 ? '1 problem' : `${problems.length} problems`;
  console.error(`\nThe game data has ${count}:\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error('\nFix the files in packages/content/src and run again.\n');
  process.exit(1);
}

const builtAreas = CONTENT.areas.filter((area) => area.habitats.length > 0).length;
console.log(
  `Game data is sound: ${CONTENT.fish.length} fish and ${CONTENT.rods.length} rods, with fish in ${builtAreas} of ${CONTENT.areas.length} areas.`,
);
