# The goal is to build a server that runs both the frontend and the backend on different ports
# And then put some fucking reverse_proxy on top

FROM python:3.10-bookworm

RUN apt-get update && apt-get install -y nodejs npm nginx

ARG NEXT_PUBLIC_API_URL="/api"

# Build the frontend
RUN mkdir /frontend
WORKDIR /frontend

COPY ./frontend .
RUN npm i
RUN npx next build

# Build the backend
RUN pip3 install pipenv

RUN mkdir /backend
WORKDIR /backend

COPY ./django .
RUN pipenv install --deploy

# Prepare ngnix

COPY ./devops/ngnix.conf /etc/nginx/sites-available/c.conf
RUN ln -s /etc/nginx/sites-available/c.conf /etc/nginx/sites-enabled/c.conf
RUN rm /etc/nginx/sites-enabled/default
RUN service nginx start

EXPOSE 80

COPY ./devops/startup.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/startup.sh
ENTRYPOINT ["/usr/local/bin/startup.sh"]