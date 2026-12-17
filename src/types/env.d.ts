declare global {
  namespace NodeJS {
    interface ProcessEnv {
      PORT: string | undefined;
      HOST: string | undefined;
      DATABASE_URL: string | undefined;
      DATABASE_URL_UNPOOLED: string | undefined;
      ARCJET_KEY: string | undefined;
      ARCJET_MODE: 'DRY_RUN' | 'LIVE' | undefined;
    }
  }
}

export {};
