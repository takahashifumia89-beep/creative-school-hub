export function layoutPracticeStorageKeys(
  challengeId: string,
  userId?: string,
) {
  return {
    draft: userId
      ? `csh-layout-practice:${userId}:${challengeId}`
      : `csh-layout-practice:${challengeId}`,
    project: userId ? `csh-layout-project:${userId}:${challengeId}` : null,
  };
}
