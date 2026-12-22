export const statsPreview = import.meta.env.DEV && import.meta.env.PUBLIC_READER_STATS_PREVIEW === "true";
export const statsEnabled = import.meta.env.PROD && import.meta.env.PUBLIC_READER_STATS_ENABLED === "true";
export const showReaderStats = statsPreview || statsEnabled;
