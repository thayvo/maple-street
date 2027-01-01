FROM node:24-alpine AS web
WORKDIR /src
COPY package*.json ./
RUN npm ci
COPY voice/ ./voice/
COPY vocabulary/ ./vocabulary/
COPY ielts.tsv speaking-data.json ./
COPY *.js *.mjs *.html ./
RUN npm run build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY api/ ./
RUN dotnet publish -c Release -o /out
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
COPY --from=web /src/dist ./wwwroot
RUN echo server > wwwroot/mode.txt
USER $APP_UID
ENTRYPOINT ["dotnet","api.dll"]
