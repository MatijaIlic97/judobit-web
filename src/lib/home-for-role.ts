// Where a user lands after logging in or setting up their account.
// Parents and members land on the leaderboard; staff go to the members page.
export const homeForRole = (role?: string) =>
  role === 'PARENT' || role === 'MEMBER' ? '/leaderboard' : '/members'
