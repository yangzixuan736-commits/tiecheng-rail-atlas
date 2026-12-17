package cn.tiecheng.atlas;

import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.Base64;
import java.util.zip.CRC32;
import javax.imageio.ImageIO;

/** Local fixtures only. Compile together with CardMedia.java using JDK 17. */
public final class CardMediaTest {
    private static void check(boolean condition) {
        if (!condition) throw new AssertionError();
    }
    private static String url(String type, byte[] data) {
        return "data:image/"+type+";base64,"+Base64.getEncoder().encodeToString(data);
    }
    private static void rejected(String url) {
        try { CardMedia.parse(url); throw new AssertionError("unexpected acceptance"); }
        catch (IllegalArgumentException expected) {}
    }
    private static byte[] fixture(String type, BufferedImage image) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        check(ImageIO.write(image, type, bytes));
        return bytes.toByteArray();
    }
    private static byte[] annotate(byte[] image) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        try (DataOutputStream out = new DataOutputStream(buffer)) {
            out.write(image, 0, 33);
            for (String tag : new String[]{"tEXt", "eXIf", "iTXt", "tIME", "pHYs"}) {
                byte[] payload = (tag+"test-only\0synthetic").getBytes(StandardCharsets.US_ASCII);
                CRC32 crc = new CRC32();
                crc.update(payload);
                out.writeInt(payload.length-4);
                out.write(payload);
                out.writeInt((int)crc.getValue());
            }
            out.write(image, 33, image.length-33);
        }
        return buffer.toByteArray();
    }
    private static byte[] animated(byte[] single, int count) throws IOException {
        int head=13+((single[10]&128)==0?0:6<<(single[10]&7));
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        out.write(single,0,head);
        out.write(new byte[]{33,(byte)255,11});
        out.write("NETSCAPE2.0".getBytes(StandardCharsets.US_ASCII));
        out.write(new byte[]{3,1,0,0,0});
        for(int i=0;i<count;i++)out.write(single,head,single.length-head-1);
        out.write(59);
        return out.toByteArray();
    }
    public static void main(String[] args) throws Exception {
        ImageIO.setUseCache(false);
        BufferedImage img = new BufferedImage(96,64,BufferedImage.TYPE_INT_ARGB);
        img.setRGB(21,9,0xff13eace);
        byte[] clean = fixture("png",img);
        CardMedia card = CardMedia.parse(url("png",annotate(clean)));
        check(Arrays.equals(clean,card.bytes));
        check(ImageIO.read(new ByteArrayInputStream(card.bytes)).getRGB(21,9)==0xff13eace);
        check(card.mime.equals("image/png"));
        System.out.println("PASS PNG removes text, EXIF, XMP, time and density; original pixel unchanged");
        rejected(null);
        rejected("data:image/png;base64,!");
        rejected(url("gif",clean));
        rejected(url("png",Arrays.copyOf(clean,clean.length-1)));
        rejected(url("png",Arrays.copyOf(clean,clean.length+1)));
        rejected(url("png",fixture("png",new BufferedImage(1441,1,BufferedImage.TYPE_INT_RGB))));
        byte[] bad = clean.clone();bad[19]^=1;
        rejected(url("png",bad));
        System.out.println("PASS malformed URL, wrong MIME, invalid PNG bounds, CRC, truncated and trailing data");
        byte[] gif = fixture("gif",img);
        CardMedia movie = CardMedia.parse(url("gif",gif));
        check(Arrays.equals(gif,movie.bytes)&&movie.mime.equals("image/gif"));
        byte[] withComment = Arrays.copyOf(gif,gif.length+5);
        System.arraycopy(new byte[]{33,(byte)254,1,65,0,59},0,withComment,gif.length-1,6);
        rejected(url("gif",withComment));
        byte[] animation=animated(gif,96);
        check(Arrays.equals(animation,CardMedia.parse(url("gif",animation)).bytes));
        rejected(url("gif",animated(gif,97)));
        System.out.println("PASS GIF loop and 96 frames retained, comment extension and excess frames rejected");
        boolean[] closed={false};
        try {
            card.write(new OutputStream() {
                public void write(int b) throws IOException { throw new IOException("simulated disk full"); }
                public void close(){closed[0]=true;}
            });
            throw new AssertionError("write incorrectly succeeded");
        } catch (IOException expected) { check(closed[0]); }
        try {
            card.write(new ByteArrayOutputStream(){
                public void close() throws IOException { throw new IOException("simulated close failure"); }
            });
            throw new AssertionError("close incorrectly succeeded");
        } catch (IOException expected) {}
        System.out.println("PASS full storage and close failure propagate, output closed");
        File dir=Files.createTempDirectory("synthetic-card-").toFile();
        File cached=card.stage(dir);
        try {
            check(Arrays.equals(Files.readAllBytes(cached.toPath()),clean));
            check(CardMedia.current(cached,cached.lastModified()+100));
            check(!CardMedia.current(cached,cached.lastModified()+CardMedia.LIFETIME));
            check(!CardMedia.current(cached,cached.lastModified()-1));
            check(CardMedia.isName(cached.getName()));
            check(!CardMedia.isName("../"+cached.getName()));
            check(!CardMedia.isName("backup.json"));
            check(!CardMedia.isName(cached.getName()+"?read"));
        } finally {
            Files.delete(cached.toPath());
            Files.delete(dir.toPath());
        }
        System.out.println("PASS isolated cache token, expiration and clock rollback");
        for(String arg:args){
            File input=new File(arg);
            String format=input.getName().endsWith(".gif")?"gif":"png";
            CardMedia media=CardMedia.parse(url(format,Files.readAllBytes(input.toPath())));
            BufferedImage picture=ImageIO.read(new ByteArrayInputStream(media.bytes));
            check(picture!=null);
            System.out.println("PASS supplied "+format+" "+picture.getWidth()+"x"+picture.getHeight()+" "+media.bytes.length+" bytes");
        }
    }
}
