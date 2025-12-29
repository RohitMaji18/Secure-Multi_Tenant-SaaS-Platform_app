import AWS from "aws-sdk"
import { v4 as uuidv4 } from "uuid"

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || "us-east-1",
})

export const uploadLogoToS3 = async (fileBuffer, fileName, tenantId) => {
  const key = `tenants/${tenantId}/logo/${uuidv4()}-${fileName}`

  const params = {
    Bucket: process.env.AWS_S3_BUCKET,
    Key: key,
    Body: fileBuffer,
    ContentType: "image/png,image/jpeg,image/gif",
    ACL: "public-read",
    Metadata: {
      tenantId,
      uploadedAt: new Date().toISOString(),
    },
  }

  return new Promise((resolve, reject) => {
    s3.upload(params, (err, data) => {
      if (err) {
        reject(err)
      } else {
        resolve({
          url: data.Location,
          key: data.Key,
        })
      }
    })
  })
}

export const deleteLogoFromS3 = async (logoKey) => {
  if (!logoKey) return

  const params = {
    Bucket: process.env.AWS_S3_BUCKET,
    Key: logoKey,
  }

  return new Promise((resolve, reject) => {
    s3.deleteObject(params, (err, data) => {
      if (err) {
        reject(err)
      } else {
        resolve(data)
      }
    })
  })
}

export const getPresignedUrl = async (logoKey) => {
  const params = {
    Bucket: process.env.AWS_S3_BUCKET,
    Key: logoKey,
    Expires: 3600,
  }

  return s3.getSignedUrl("getObject", params)
}
