package io.github.leonhardkim.dinnerfornine;

import android.system.Os;
import android.system.OsConstants;
import android.util.Log;

import java.io.File;
import java.io.FileDescriptor;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.regex.Pattern;

/** 앱 내부 저장소의 세이브 칸. 쓰는 도중 꺼져도 이전 내용이 남는다(임시 파일 → fsync → 원자적 이름 바꾸기). */
final class SaveStore {
    static final int MAX_BYTES = 2 * 1024 * 1024;
    private static final Pattern SLOT = Pattern.compile("[a-z0-9_]{1,24}");
    private static final String TAG = "DinnerForNine";

    private final File dir;

    SaveStore(File filesDir) {
        dir = new File(filesDir, "saves");
    }

    private File file(String slot) {
        return slot != null && SLOT.matcher(slot).matches() ? new File(dir, slot + ".sav") : null;
    }

    synchronized boolean save(String slot, String text) {
        File dst = file(slot);
        // UTF-8은 글자 수 이상이므로 길이만으로 먼저 거른다
        if (dst == null || text == null || text.length() > MAX_BYTES) return false;
        byte[] data = text.getBytes(StandardCharsets.UTF_8);
        if (data.length > MAX_BYTES) return false;
        File tmp = new File(dir, slot + ".tmp");
        try {
            if (!dir.isDirectory() && !dir.mkdirs()) return false;
            try (FileOutputStream out = new FileOutputStream(tmp)) {
                out.write(data);
                out.getFD().sync();
            }
            Os.rename(tmp.getPath(), dst.getPath());
        } catch (Exception e) {
            Log.e(TAG, "save failed: " + slot, e);
            tmp.delete();
            return false;
        }
        // 이름 바꾸기 자체도 디스크에 남긴다. 여기서 실패해도 파일 내용은 온전하다.
        try {
            FileDescriptor fd = Os.open(dir.getPath(), OsConstants.O_RDONLY, 0);
            try {
                Os.fsync(fd);
            } finally {
                Os.close(fd);
            }
        } catch (Exception e) {
            Log.w(TAG, "dir fsync failed", e);
        }
        return true;
    }

    synchronized String load(String slot) {
        File f = file(slot);
        if (f == null || !f.isFile() || f.length() > MAX_BYTES) return "";
        try {
            return new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8);
        } catch (Exception e) {
            Log.e(TAG, "load failed: " + slot, e);
            return "";
        }
    }

    /** load가 빈 문자열일 때 "없음"과 "있는데 못 읽음"을 구별하는 용도 */
    synchronized boolean exists(String slot) {
        File f = file(slot);
        return f != null && f.isFile();
    }
}
