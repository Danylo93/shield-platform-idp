FROM eclipse-temurin:${{ values.runtimeVersion }}-jre-jammy AS runtime
WORKDIR /app
MAINTAINER Platform Team <platform@example.com>
ARG JAVA_JAR=target/app.jar
ENV JAVA_JAR=${JAVA_JAR}
ENV JAVA_OPTS=""
ENV TZ=America/Sao_Paulo
ENV APP_PORT=${{ values.port }}
EXPOSE ${{ values.port }}
ENTRYPOINT ["sh", "-c", "java ${JAVA_OPTS} -jar ${JAVA_JAR}"]
