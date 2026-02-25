FROM python:${{ values.runtimeVersion }}-slim
WORKDIR /app
COPY src ./src
EXPOSE 8080
CMD ["python", "src/main.py"]
