FROM node:18-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем остальные файлы
COPY . .

# Собираем проект
RUN npm run build

# Создаем папки для данных
RUN mkdir -p data logs

# Экспортируем порт
EXPOSE 3000

# Запускаем приложение
CMD ["npm", "start"]
