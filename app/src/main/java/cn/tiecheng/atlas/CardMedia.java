package cn.tiecheng.atlas;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;
import java.util.UUID;
import java.util.zip.CRC32;

/** Bounded, local-only formats used by the WebView canvas and tripsmap14.film. */
final class CardMedia {
    static final String UUID_NAME = "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}";
    static final long LIFETIME = 10L * 60 * 1000;
    private static final String PNG = "data:image/png;base64,", GIF = "data:image/gif;base64,";
    private static final byte[] LOOP = "NETSCAPE2.0".getBytes(StandardCharsets.US_ASCII);
    final byte[] bytes;
    final String mime, suffix;

    private CardMedia(byte[] content, String format) {
        bytes = content;
        mime = "image/"+format;
        suffix = "."+format;
    }
    private static void require(boolean valid) {
        if (!valid) throw new IllegalArgumentException("invalid card image");
    }
    static CardMedia parse(String url) {
        require(url != null && url.length() <= 6_000_000);
        boolean gif=url.startsWith(GIF);
        require(gif || url.startsWith(PNG));
        byte[] raw=Base64.getDecoder().decode(url.substring((gif?GIF:PNG).length()));
        if (gif) {
            validateGif(raw);
            return new CardMedia(raw,"gif");
        }
        return new CardMedia(stripPng(raw),"png");
    }

    // Preserve the original pixels and transparency, never forward metadata chunks.
    private static byte[] stripPng(byte[] raw) {
        ByteBuffer input=ByteBuffer.wrap(raw);
        require(raw.length>=45 && input.getLong(0)==0x89504e470d0a1a0aL);
        int end=8;
        boolean pixels=false;
        CRC32 crc=new CRC32();
        for (int i=8; i<=raw.length-12; ) {
            int size=input.getInt(i);
            require(size>=0 && size<=raw.length-i-12);
            crc.reset();crc.update(raw,i+4,size+4);
            require((int)crc.getValue()==input.getInt(i+size+8));
            int next=i+size+12;
            String type=new String(raw,i+4,4,StandardCharsets.US_ASCII);
            require((i==8)==type.equals("IHDR"));
            boolean retain=true;
            switch(type) {
                case "IHDR":
                    require(size==13);
                    int w=input.getInt(i+8), h=input.getInt(i+12);
                    require(w>0 && w<=1440 && h>0 && h<=8192 && (long)w*h<=6_000_000L);
                    break;
                case "PLTE": case "tRNS": require(!pixels);break;
                case "IDAT": pixels|=size>0;break;
                case "IEND": require(pixels && size==0 && next==raw.length);break;
                default:
                    require((raw[i+4]&32)!=0); // Reject unknown critical chunks.
                    retain=false;
            }
            if(retain){
                if(end!=i)System.arraycopy(raw,i,raw,end,next-i);
                end+=next-i;
            }
            if(type.equals("IEND"))return end==raw.length?raw:Arrays.copyOf(raw,end);
            i=next;
        }
        throw new IllegalArgumentException("missing PNG end");
    }

    private static int word(byte[] data,int at){
        return (data[at]&255)|((data[at+1]&255)<<8);
    }
    private static int palette(byte flags){
        return (flags&128)==0?0:6<<(flags&7);
    }
    // Accept image frames, animation timing and loop control only. Reject text,
    // comments, arbitrary application extensions and data after the trailer.
    private static void validateGif(byte[] data) {
        require(data.length>=14 && data.length<=4194304);
        String signature=new String(data,0,6,StandardCharsets.US_ASCII);
        require(signature.equals("GIF89a")||signature.equals("GIF87a"));
        int w=word(data,6),h=word(data,8);
        require(w>0 && w<=720 && h>0 && h<=1280);
        int i=13+palette(data[10]),frames=0;
        while(i<data.length) {
            int block=data[i++]&255;
            if(block==59){
                require(frames>0 && i==data.length);
                return;
            }
            if(block==33){
                require(i<data.length);
                int label=data[i++]&255;
                if(label==249){
                    require(i+6<=data.length && data[i]==4 && data[i+5]==0);
                    i+=6;
                }else{
                    require(label==255 && i+17<=data.length && data[i++]==11);
                    for(byte b:LOOP)require(data[i++]==b);
                    require(data[i]==3 && data[i+1]==1 && data[i+4]==0);
                    i+=5;
                }
                continue;
            }
            require(block==44 && i+9<=data.length && ++frames<=96);
            int width=word(data,i+4),height=word(data,i+6);
            require(width>0 && height>0 && word(data,i)+width<=w && word(data,i+2)+height<=h);
            i+=9+palette(data[i+8]);
            require(i<data.length && data[i]>=2 && data[i]<=8);
            i++;
            while(true){
                require(i<data.length);
                int n=data[i++]&255;
                if(n==0)break;
                i+=n;
            }
        }
        throw new IllegalArgumentException("missing GIF end");
    }

    static boolean isName(String name) {
        return name!=null && name.matches(UUID_NAME+"\\.(png|gif)");
    }
    static boolean current(File file,long now) {
        long created=file.lastModified();
        return file.isFile() && created<=now && created>now-LIFETIME;
    }
    void write(OutputStream destination) throws IOException {
        if(destination==null)throw new IOException("no output");
        try(OutputStream out=destination){
            out.write(bytes);
            out.flush();
        }
    }
    File stage(File dir) throws IOException {
        if(!dir.isDirectory() && !dir.mkdirs() && !dir.isDirectory())throw new IOException("share cache");
        File file=new File(dir,UUID.randomUUID()+suffix);
        if(!file.createNewFile())throw new IOException("share collision");
        try {
            write(new FileOutputStream(file));
            return file;
        }catch(IOException|RuntimeException e){
            file.delete();
            throw e;
        }
    }
}
