import NextAuth from 'next-auth';
import Slack from 'next-auth/providers/slack';
import { isWorkspaceAdmin } from '@/lib/slackAdmin';

const teamId = process.env.SLACK_TEAM_ID;

const TEAM_ID_CLAIM = 'https://slack.com/team_id';
const USER_ID_CLAIM = 'https://slack.com/user_id';

const REMEMBER_ADMIN_SECONDS = 60 * 60 * 24 * 90;
const RECHECK_ADMIN_AFTER_MS = 1000 * 60 * 60 * 12;

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Slack],
  session: { strategy: 'jwt', maxAge: REMEMBER_ADMIN_SECONDS },
  trustHost: true,
  pages: { signIn: '/admin/login', error: '/admin/login' },
  callbacks: {
    async signIn({ profile }) {
      const slackTeamId = profile?.[TEAM_ID_CLAIM];
      const slackUserId = profile?.[USER_ID_CLAIM] ?? profile?.sub;
      if (!teamId || slackTeamId !== teamId) return false;
      if (typeof slackUserId !== 'string' || !slackUserId) return false;
      return isWorkspaceAdmin(slackUserId);
    },
    async jwt({ token, account, profile }) {
      if (account && profile) {
        const slackUserId = profile[USER_ID_CLAIM] ?? profile.sub;
        if (typeof slackUserId === 'string' && slackUserId) {
          token.slackUserId = slackUserId;
          token.isAdmin =
            !!teamId && profile[TEAM_ID_CLAIM] === teamId && (await isWorkspaceAdmin(slackUserId));
        } else {
          token.isAdmin = false;
        }
        token.adminCheckedAt = Date.now();
      } else if (
        token.isAdmin &&
        Date.now() - Number(token.adminCheckedAt ?? 0) > RECHECK_ADMIN_AFTER_MS
      ) {
        token.isAdmin =
          typeof token.slackUserId === 'string' && (await isWorkspaceAdmin(token.slackUserId));
        token.adminCheckedAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      session.user.isAdmin = !!token.isAdmin;
      session.user.slackUserId = typeof token.slackUserId === 'string' ? token.slackUserId : '';
      return session;
    },
  },
});
