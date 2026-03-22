FROM python:3.11-slim
WORKDIR /app

# copy and install requirements.txt
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# copy app code to current /app directory in container
COPY . .

# expose the backend api port
EXPOSE 8000

# start the backend (FastAPI engine)
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]