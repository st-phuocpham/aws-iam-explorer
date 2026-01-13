# Deployment Guide

## Production Build

To build the application for production:

```bash
cd aws-iam-explorer
pnpm build
```

This will create a `dist/` directory with optimized static files.

## Deployment Options

### 1. Static Hosting (Recommended)

The application can be deployed to any static hosting service:

- **Vercel**: Connect your Git repository for automatic deployments
- **Netlify**: Drag and drop the `dist/` folder or connect via Git
- **GitHub Pages**: Use GitHub Actions to build and deploy
- **AWS S3 + CloudFront**: Upload to S3 bucket with static website hosting
- **Firebase Hosting**: Use Firebase CLI to deploy

### 2. Docker Deployment

Create a `Dockerfile` in the project root:

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:
```bash
docker build -t aws-iam-explorer .
docker run -p 80:80 aws-iam-explorer
```

### 3. Environment Configuration

For production deployments, you may want to configure:

- **Base URL**: Update `base` in `vite.config.ts` if deploying to a subdirectory
- **API URLs**: Modify the fetch URLs in `src/utils/api.ts` if serving JSON files from a different location
- **HTTPS**: Ensure all API calls use HTTPS in production

## Performance Optimization

The application includes several optimizations:

- **Code Splitting**: Vite automatically splits code for optimal loading
- **Tree Shaking**: Unused code is eliminated from the bundle
- **Asset Optimization**: Images and other assets are optimized
- **Lazy Loading**: Components load on demand
- **Caching**: Browser caching is configured for optimal performance

## Browser Compatibility

The application supports:

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)  
- Safari (latest 2 versions)
- Edge (latest 2 versions)

## Security Considerations

- All data is loaded from static JSON files
- No server-side processing required
- No user data is collected or stored
- CORS headers should be configured if serving from different domains